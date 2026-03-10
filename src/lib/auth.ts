/**
 * AWS Cognito Authentication Service
 * Handles authentication flow with AWS Cognito
 */

import { Amplify } from "aws-amplify";
import {
  signIn,
  signOut,
  getCurrentUser,
  fetchAuthSession,
} from "aws-amplify/auth";
import CryptoJS from "crypto-js";

// Store client secret and ID for SECRET_HASH computation (if client has secret)
let storedClientSecret: string | undefined;
let storedClientId: string | undefined;
let storedUserPoolId: string | undefined;
let storedRegion: string | undefined;

// Token refresh interval timer
let tokenRefreshInterval: ReturnType<typeof setInterval> | null = null;

// Configure Amplify (should be called once at app initialization)
export const configureAmplify = (config: {
  userPoolId: string;
  userPoolClientId: string;
  region: string;
  clientSecret?: string; // Optional: only if App Client has a secret
  oauth?: {
    domain: string;
    scopes: string[];
    redirectSignIn: string;
    redirectSignOut: string;
    responseType: "code" | "token";
  };
}) => {
  // Trim whitespace from config values
  const userPoolId = config.userPoolId?.trim() || "";
  const userPoolClientId = config.userPoolClientId?.trim() || "";
  const region = config.region?.trim() || "";

  // Store values for SECRET_HASH computation if client has secret
  // Only store if it's not empty after trimming
  const trimmedSecret = config.clientSecret?.trim();
  storedClientSecret =
    trimmedSecret && trimmedSecret.length > 0 ? trimmedSecret : undefined;
  storedClientId = userPoolClientId;
  storedUserPoolId = userPoolId;
  storedRegion = region;

  // Validate required configuration
  if (!userPoolId) {
    console.error(
      "❌ VITE_COGNITO_USER_POOL_ID is not set or is empty. Please configure it in your .env file."
    );
    console.error("Current value:", config.userPoolId);
    return;
  }

  if (!userPoolClientId) {
    console.error(
      "❌ VITE_COGNITO_USER_POOL_CLIENT_ID is not set or is empty. Please configure it in your .env file."
    );
    console.error("Current value:", config.userPoolClientId);
    return;
  }

  if (!region) {
    console.error(
      "❌ VITE_COGNITO_REGION is not set or is empty. Please configure it in your .env file."
    );
    console.error("Current value:", config.region);
    return;
  }

  try {
    const amplifyConfig: any = {
      Auth: {
        Cognito: {
          userPoolId: userPoolId,
          userPoolClientId: userPoolClientId,
          ...(config.oauth && {
            loginWith: {
              oauth: {
                domain: config.oauth.domain,
                scopes: config.oauth.scopes,
                redirectSignIn: [config.oauth.redirectSignIn],
                redirectSignOut: [config.oauth.redirectSignOut],
                responseType: config.oauth.responseType,
              },
            },
          }),
        },
      },
    };

    Amplify.configure(amplifyConfig);

    if (config.clientSecret) {
      console.log(
        "✅ Amplify configured successfully with Cognito (Client with Secret)"
      );
    } else {
      console.log(
        "✅ Amplify configured successfully with Cognito (Public Client)"
      );
    }
  } catch (error) {
    console.error("Error configuring Amplify:", error);
    throw error;
  }
};

/**
 * Compute SECRET_HASH for Cognito authentication
 * SECRET_HASH = base64(HMAC-SHA256(username + clientId, clientSecret))
 */
const computeSecretHash = async (
  username: string,
  clientId: string,
  clientSecret: string
): Promise<string> => {
  // Check if crypto.subtle is available
  if (typeof crypto === "undefined" || !crypto.subtle) {
    console.warn(
      "⚠️ Web Crypto API not available. This usually means the site is not served over HTTPS.\n" +
        "Falling back to alternative method. For production, please enable HTTPS."
    );

    // Fallback: Use a simple hash implementation (not cryptographically secure as Web Crypto)
    // This allows the app to work on HTTP but with a warning
    return fallbackComputeSecretHash(username, clientId, clientSecret);
  }

  const encoder = new TextEncoder();
  const keyData = encoder.encode(clientSecret);
  const messageData = encoder.encode(username + clientId);

  const key = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("HMAC", key, messageData);
  return btoa(String.fromCharCode(...new Uint8Array(signature)));
};

/**
 * Fallback hash computation for non-HTTPS environments using crypto-js
 * This provides proper HMAC-SHA256 compatible with AWS Cognito
 */
const fallbackComputeSecretHash = (
  username: string,
  clientId: string,
  clientSecret: string
): string => {
  // Use crypto-js for proper HMAC-SHA256 computation
  // This is compatible with AWS Cognito's expected SECRET_HASH format
  const message = username + clientId;
  const hash = CryptoJS.HmacSHA256(message, clientSecret);
  return CryptoJS.enc.Base64.stringify(hash);
};

/**
 * Decode JWT payload (no signature verification; used only to read username for SECRET_HASH).
 * Cognito id token payload contains cognito:username, preferred_username, or sub.
 */
function getUsernameFromIdToken(idToken: string): string | null {
  try {
    const parts = idToken.trim().split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    if (!payload) return null;
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/"))
    );
    return (
      decoded["cognito:username"] ??
      decoded.preferred_username ??
      decoded.username ??
      decoded.sub ??
      null
    );
  } catch {
    return null;
  }
}

/**
 * Sign in with username/email and password
 * Handles both public client (no secret) and client with secret
 * Returns either tokens or email verification challenge
 */
export const signInWithPassword = async (
  username: string,
  password: string
): Promise<
  | { idToken: string; accessToken: string; refreshToken?: string }
  | {
      requiresEmailVerification: true;
      session: string | null;
      username: string;
    }
> => {
  try {
    // If client has a secret, use direct Cognito API with SECRET_HASH
    if (
      storedClientSecret &&
      storedClientId &&
      storedUserPoolId &&
      storedRegion
    ) {
      const secretHash = await computeSecretHash(
        username,
        storedClientId,
        storedClientSecret
      );

      // Call Cognito API directly with SECRET_HASH
      const response = await fetch(
        `https://cognito-idp.${storedRegion}.amazonaws.com/`,
        {
          method: "POST",
          headers: {
            "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
            "Content-Type": "application/x-amz-json-1.1",
          },
          body: JSON.stringify({
            AuthFlow: "USER_PASSWORD_AUTH",
            ClientId: storedClientId,
            AuthParameters: {
              USERNAME: username,
              PASSWORD: password,
              SECRET_HASH: secretHash,
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage = errorData.message || "Authentication failed";

        console.log("Cognito error response:", errorData);

        if (errorData.__type === "ResourceNotFoundException") {
          throw new Error(
            `Cognito App Client not found.\n\n` +
              `Please verify:\n` +
              `1. VITE_COGNITO_APP_CLIENT_ID is correct: "${storedClientId}"\n` +
              `2. The client exists in your User Pool: "${storedUserPoolId}"\n` +
              `3. The region is correct: "${storedRegion}"\n\n` +
              `Original error: ${errorMessage}`
          );
        }

        if (errorData.__type === "UserNotConfirmedException") {
          // User email is not verified, return challenge
          console.log(
            "UserNotConfirmedException detected, returning email verification requirement"
          );
          return {
            requiresEmailVerification: true,
            session: null,
            username: username,
          };
        }

        if (
          errorData.__type === "NotAuthorizedException" &&
          errorMessage.includes("SECRET_HASH")
        ) {
          throw new Error(
            `Client secret required but not configured.\n\n` +
              `Your Cognito App Client "${storedClientId}" is configured with a client secret.\n` +
              `Please set VITE_COGNITO_CLIENT_SECRET in your environment variables.\n\n` +
              `Note: This is different from AWS_SECRET_ACCESS_KEY.\n` +
              `The Cognito client secret can be found in AWS Cognito Console > User Pools > App Clients.`
          );
        }

        throw new Error(errorData.__type + ": " + errorMessage);
      }

      const authResult = await response.json();

      console.log("Cognito auth result:", authResult);

      // Check if email verification is required (EMAIL_OTP challenge)
      if (authResult.ChallengeName === "EMAIL_OTP") {
        console.log(
          "EMAIL_OTP challenge detected, returning email verification requirement"
        );
        return {
          requiresEmailVerification: true,
          session: authResult.Session,
          username: username,
        };
      }

      // Also check for other challenge types that might require email verification
      if (
        authResult.ChallengeName === "SOFTWARE_TOKEN_MFA" ||
        authResult.ChallengeName === "CUSTOM_CHALLENGE"
      ) {
        return {
          requiresEmailVerification: true,
          session: authResult.Session,
          username: username,
        };
      }

      if (authResult.AuthenticationResult) {
        // Store tokens in Amplify-compatible format
        const tokens = {
          idToken: authResult.AuthenticationResult.IdToken,
          accessToken: authResult.AuthenticationResult.AccessToken,
          refreshToken: authResult.AuthenticationResult.RefreshToken,
        };

        // Store in localStorage in Amplify format
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.${username}.idToken`,
          tokens.idToken
        );
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.${username}.accessToken`,
          tokens.accessToken
        );
        if (tokens.refreshToken) {
          localStorage.setItem(
            `CognitoIdentityServiceProvider.${storedClientId}.${username}.refreshToken`,
            tokens.refreshToken
          );
        }
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.LastAuthUser`,
          username
        );

        // Also store in cognito_tokens with username for refresh (Client with Secret needs SECRET_HASH)
        storeCognitoTokens({ ...tokens, cognitoUsername: username });

        console.log(
          `[Auth] ✅ Tokens stored successfully for user: ${username}`
        );

        return {
          idToken: tokens.idToken,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        };
      } else {
        throw new Error("Authentication failed: No tokens received");
      }
    }

    // If no client secret, use Amplify's signIn (public client)
    // However, if the client actually requires a secret, this will fail
    try {
      const signInResult = await signIn({ username, password });

      // Check if sign in is complete
      if (signInResult.isSignedIn) {
        // Get tokens after successful sign in
        const session = await fetchAuthSession({ forceRefresh: false });
        const tokens = session.tokens;

        if (!tokens?.accessToken) {
          throw new Error("Failed to retrieve access token after sign in");
        }

        const tokenData = {
          idToken: tokens.idToken?.toString() || "",
          accessToken: tokens.accessToken.toString(),
          refreshToken: (tokens as any)?.refreshToken?.toString() || undefined,
        };

        // Store tokens in cognito_tokens as well
        storeCognitoTokens(tokenData);

        console.log(
          `[Auth] ✅ Tokens stored successfully for user: ${username}`
        );

        return tokenData;
      }

      // If not signed in, check if there's a next step (e.g., MFA, new password required)
      if (signInResult.nextStep) {
        const { signInStep } = signInResult.nextStep;
        if (signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
          throw new Error("New password required. Please reset your password.");
        } else if (
          signInStep === "CONFIRM_SIGN_IN_WITH_SMS_CODE" ||
          signInStep === "CONFIRM_SIGN_IN_WITH_TOTP_CODE"
        ) {
          throw new Error(
            "Multi-factor authentication is required. Please contact support."
          );
        }
      }

      throw new Error("Sign in failed. Please check your credentials.");
    } catch (amplifyError: any) {
      console.log("Amplify sign-in error:", amplifyError);

      // Check if this is a UserNotConfirmedException
      if (
        amplifyError.name === "UserNotConfirmedException" ||
        amplifyError.message?.includes("UserNotConfirmed") ||
        amplifyError.message?.includes("not confirmed") ||
        amplifyError.message?.includes("User is not confirmed")
      ) {
        console.log(
          "UserNotConfirmedException detected in Amplify path, returning email verification requirement"
        );
        return {
          requiresEmailVerification: true,
          session: null,
          username: username,
        };
      }

      // Check if the error indicates that SECRET_HASH is required
      if (
        amplifyError.message?.includes("SECRET_HASH") ||
        amplifyError.message?.includes("secret") ||
        amplifyError.name === "NotAuthorizedException"
      ) {
        throw new Error(
          `Your Cognito App Client "${storedClientId}" requires a client secret.\n\n` +
            `Please set VITE_COGNITO_CLIENT_SECRET in your environment variables.\n\n` +
            `Note: This is the Cognito App Client secret (found in AWS Cognito Console),\n` +
            `not AWS_SECRET_ACCESS_KEY (which is for backend AWS API access).`
        );
      }
      throw amplifyError;
    }
  } catch (error: any) {
    console.error("Error signing in:", error);

    // Check for configuration errors
    if (
      error.name === "AuthUserPoolException" ||
      error.message?.includes("not configured") ||
      error.message?.includes("UserPool")
    ) {
      throw new Error(
        "Cognito is not configured. Please set VITE_COGNITO_USER_POOL_ID, VITE_COGNITO_USER_POOL_CLIENT_ID, and VITE_COGNITO_REGION in your environment variables."
      );
    }

    // Re-throw with a user-friendly message
    if (error.message) {
      throw error;
    }
    throw new Error("Failed to sign in. Please check your credentials.");
  }
};

/**
 * Decode JWT token to get expiration time
 */
const getTokenExpiration = (token: string): number | null => {
  try {
    // JWT tokens have 3 parts: header.payload.signature
    const parts = token.split(".");
    if (parts.length !== 3) {
      return null; // Invalid token format
    }

    // Decode the payload (second part)
    const payload = JSON.parse(atob(parts[1]));
    const exp = payload.exp; // Expiration time in seconds

    return exp || null;
  } catch (error) {
    console.error("Error decoding token:", error);
    return null;
  }
};

/**
 * Decode JWT token to check expiration (with optional buffer for clock skew).
 * Exported for API interceptor to avoid sending expired tokens on first request.
 */
export const isTokenExpired = (
  token: string,
  bufferSeconds: number = 60
): boolean => {
  try {
    const exp = getTokenExpiration(token);

    if (!exp) {
      return true; // No expiration claim, consider expired
    }

    const currentTime = Math.floor(Date.now() / 1000);
    return exp < currentTime + bufferSeconds;
  } catch (error) {
    console.error("Error checking token expiration:", error);
    return true; // If we can't decode, consider expired
  }
};

/**
 * Check if token needs refresh (10 minutes before expiry)
 */
const shouldRefreshToken = (token: string): boolean => {
  try {
    const exp = getTokenExpiration(token);

    if (!exp) {
      return true; // No expiration, should refresh
    }

    // Refresh if less than 10 minutes remaining
    const currentTime = Math.floor(Date.now() / 1000);
    const tenMinutes = 600; // 10 minutes in seconds
    return exp < currentTime + tenMinutes;
  } catch (error) {
    console.error("Error checking if token needs refresh:", error);
    return true;
  }
};

/**
 * Refresh id/access tokens using Cognito REFRESH_TOKEN_AUTH (no Amplify session needed).
 * Use when we have a refresh token in storage but Amplify has no session.
 */
export async function refreshWithCognitoApi(
  refreshToken: string
): Promise<{
  idToken: string;
  accessToken: string;
  refreshToken?: string;
  cognitoUsername?: string;
} | null> {
  if (!storedClientId || !storedRegion) return null;

  try {
    const body: Record<string, unknown> = {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: storedClientId,
      AuthParameters: {
        REFRESH_TOKEN: refreshToken,
      },
    };

    if (storedClientSecret) {
      // SECRET_HASH for refresh: Cognito expects the username the token was issued to (HMAC is over username+clientId).
      // Resolve in order: cognito_tokens.cognitoUsername -> LastAuthUser -> ablefield_session -> id token payload -> Amplify storage
      let usernameForHash: string | null = null;
      if (typeof window !== "undefined") {
        const stored = getStoredCognitoTokens();
        
        // Try multiple sources for username
        const lastUser = localStorage.getItem(
          `CognitoIdentityServiceProvider.${storedClientId}.LastAuthUser`
        );
        
        let sessionUser: string | undefined;
        try {
          const session = JSON.parse(
            localStorage.getItem("ablefield_session") || "{}"
          );
          sessionUser = session.cognitoUsername || session.username;
        } catch (_) {}
        
        const tokenUsername =
          stored?.idToken && getUsernameFromIdToken(stored.idToken)
            ? getUsernameFromIdToken(stored.idToken)
            : null;
        
        usernameForHash =
          stored?.cognitoUsername ??
          lastUser ??
          sessionUser ??
          tokenUsername;
        
        if (!usernameForHash) {
          console.error(
            "[Cognito] ❌ Cannot find username for SECRET_HASH computation. Refresh will likely fail.",
            {
              hasStoredCognitoUsername: !!stored?.cognitoUsername,
              hasLastUser: !!lastUser,
              hasSessionUser: !!sessionUser,
              hasTokenUsername: !!tokenUsername,
            }
          );
          // Return null instead of attempting with invalid username
          return null;
        }
        
        if (import.meta.env.DEV) {
          console.log("[Cognito] Using username for SECRET_HASH:", {
            username: usernameForHash.substring(0, 5) + "...",
            source: stored?.cognitoUsername
              ? "cognito_tokens"
              : lastUser
              ? "LastAuthUser"
              : sessionUser
              ? "ablefield_session"
              : "id_token",
          });
        }
      }
      
      if (!usernameForHash) {
        console.error("[Cognito] ❌ No username available for SECRET_HASH");
        return null;
      }
      
      const secretHash = await computeSecretHash(
        usernameForHash,
        storedClientId,
        storedClientSecret
      );
      (body.AuthParameters as Record<string, string>).SECRET_HASH = secretHash;
      (body.AuthParameters as Record<string, string>).USERNAME =
        usernameForHash;
    }

    const response = await fetch(
      `https://cognito-idp.${storedRegion}.amazonaws.com/`,
      {
        method: "POST",
        headers: {
          "X-Amz-Target": "AWSCognitoIdentityProviderService.InitiateAuth",
          "Content-Type": "application/x-amz-json-1.1",
        },
        body: JSON.stringify(body),
      }
    );

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      console.warn("[Auth] Cognito refresh failed:", err);
      return null;
    }

    const data = await response.json();
    const result = data?.AuthenticationResult;
    if (!result?.IdToken || !result?.AccessToken) return null;

    const cognitoUsername = getUsernameFromIdToken(result.IdToken) ?? undefined;
    return {
      idToken: result.IdToken,
      accessToken: result.AccessToken,
      refreshToken: result.RefreshToken ?? refreshToken,
      cognitoUsername,
    };
  } catch (e) {
    console.warn("[Auth] refreshWithCognitoApi error:", e);
    return null;
  }
}

/**
 * Ensure we never return an expired token; if token is expired, try refresh once.
 * Tries Amplify refresh first, then falls back to direct Cognito API refresh.
 */
async function ensureValidToken(
  sessionData: {
    idToken: string;
    accessToken?: string;
    refreshToken?: string;
  } | null
): Promise<{
  idToken: string;
  accessToken?: string;
  refreshToken?: string;
} | null> {
  if (!sessionData?.idToken) return null;
  const token = String(sessionData.idToken).trim();
  if (!isTokenExpired(token)) return sessionData;
  // Token is expired: try Amplify refresh first
  try {
    const refreshed = await fetchAuthSession({ forceRefresh: true });
    const tokens = refreshed.tokens;
    if (tokens?.idToken) {
      const id = tokens.idToken.toString();
      if (!isTokenExpired(id)) {
        const out = {
          idToken: id,
          accessToken: tokens.accessToken?.toString(),
          refreshToken: (tokens as any)?.refreshToken?.toString() || undefined,
        };
        storeCognitoTokens(out);
        return out;
      }
    }
  } catch (_) {
    // Amplify refresh failed, will try Cognito API below
  }

  // Amplify failed — try direct Cognito API refresh with stored refresh token
  const rt = sessionData.refreshToken || getStoredCognitoTokens()?.refreshToken;
  if (rt) {
    try {
      const refreshed = await refreshWithCognitoApi(String(rt).trim());
      if (refreshed && !isTokenExpired(refreshed.idToken)) {
        storeCognitoTokens(refreshed);
        // Also update Amplify-compatible localStorage keys
        const lastUser =
          storedClientId &&
          localStorage.getItem(
            `CognitoIdentityServiceProvider.${storedClientId}.LastAuthUser`
          );
        if (lastUser && storedClientId) {
          localStorage.setItem(
            `CognitoIdentityServiceProvider.${storedClientId}.${lastUser}.idToken`,
            refreshed.idToken
          );
          localStorage.setItem(
            `CognitoIdentityServiceProvider.${storedClientId}.${lastUser}.accessToken`,
            refreshed.accessToken
          );
        }
        console.log(
          "[Auth] ✅ ensureValidToken: Cognito API refresh succeeded"
        );
        return refreshed;
      }
    } catch (e) {
      console.warn("[Auth] ensureValidToken: Cognito API refresh failed:", e);
    }
  }
  return null;
}

/**
 * Get current Cognito session tokens
 * First tries to get from Amplify session with force refresh, then falls back to localStorage
 * Never returns an expired token; attempts refresh when needed
 */
export const getCognitoSession = async (forceRefresh = false) => {
  console.log(
    `[Auth] getCognitoSession called with forceRefresh=${forceRefresh}`
  );

  try {
    const session = await fetchAuthSession({ forceRefresh });
    const tokens = session.tokens;

    console.log(`[Auth] fetchAuthSession result:`, {
      hasIdToken: !!tokens?.idToken,
      hasAccessToken: !!tokens?.accessToken,
      hasRefreshToken: !!(tokens as any)?.refreshToken,
    });

    if (tokens?.idToken) {
      const idTokenString = tokens.idToken.toString();

      if (shouldRefreshToken(idTokenString) || forceRefresh) {
        const refreshedSession = await fetchAuthSession({ forceRefresh: true });
        const refreshedTokens = refreshedSession.tokens;

        if (refreshedTokens?.idToken) {
          const sessionData = {
            idToken: refreshedTokens.idToken.toString(),
            accessToken: refreshedTokens.accessToken?.toString(),
            refreshToken:
              (refreshedTokens as any)?.refreshToken?.toString() || undefined,
          };
          storeCognitoTokens(sessionData);
          return ensureValidToken(sessionData);
        }
      } else {
        const sessionData = {
          idToken: idTokenString,
          accessToken: tokens.accessToken?.toString(),
          refreshToken: (tokens as any)?.refreshToken?.toString() || undefined,
        };
        storeCognitoTokens(sessionData);
        return ensureValidToken(sessionData);
      }
    }

    console.log(`[Auth] No tokens from Amplify, checking localStorage...`);
    const storedTokens = getStoredCognitoTokens();
    console.log(`[Auth] Stored tokens:`, {
      hasIdToken: !!storedTokens?.idToken,
      hasAccessToken: !!storedTokens?.accessToken,
      hasRefreshToken: !!storedTokens?.refreshToken,
    });

    if (storedTokens?.idToken) {
      if (shouldRefreshToken(storedTokens.idToken)) {
        // When using Client with Secret, Amplify refresh fails (no SECRET_HASH). Skip it and use direct Cognito API only.
        if (!storedClientSecret) {
          try {
            const refreshedSession = await fetchAuthSession({
              forceRefresh: true,
            });
            const refreshedTokens = refreshedSession.tokens;
            if (refreshedTokens?.idToken) {
              const sessionData = {
                idToken: refreshedTokens.idToken.toString(),
                accessToken: refreshedTokens.accessToken?.toString(),
                refreshToken:
                  (refreshedTokens as any)?.refreshToken?.toString() || undefined,
              };
              storeCognitoTokens(sessionData);
              return ensureValidToken(sessionData);
            }
          } catch (_) {
            // Amplify refresh failed (e.g. no Amplify session), try Cognito API below
          }
        }

        // Direct Cognito REFRESH_TOKEN_AUTH (required for Client with Secret; fallback for public client)
        if (storedTokens.refreshToken) {
          const refreshed = await refreshWithCognitoApi(
            String(storedTokens.refreshToken).trim()
          );
          if (refreshed) {
            storeCognitoTokens(refreshed);
            return ensureValidToken(refreshed);
          }
        }

        // 3) Refresh failed – session expired, clear tokens so login screen is shown
        console.log(
          "[Auth] Session expired, clearing tokens and showing login"
        );
        clearCognitoTokens();
        return null;
      }

      console.log(`[Auth] Using stored token (no refresh needed)`);
      const sessionData = {
        idToken: String(storedTokens.idToken || "").trim(),
        accessToken: String(storedTokens.accessToken || "").trim(),
        refreshToken: storedTokens.refreshToken
          ? String(storedTokens.refreshToken).trim()
          : undefined,
      };
      return ensureValidToken(sessionData);
    }

    console.log(`[Auth] No session found, returning null`);
    return null;
  } catch (error) {
    console.warn(
      "[Auth] Error fetching Cognito session from Amplify, trying localStorage:",
      error
    );

    const storedTokens = getStoredCognitoTokens();
    if (storedTokens?.idToken) {
      if (isTokenExpired(storedTokens.idToken)) {
        if (!storedClientSecret) {
          try {
            const refreshed = await fetchAuthSession({ forceRefresh: true });
            const tokens = refreshed.tokens;
            if (tokens?.idToken) {
              const sessionData = {
                idToken: tokens.idToken.toString(),
                accessToken: tokens.accessToken?.toString(),
                refreshToken:
                  (tokens as any)?.refreshToken?.toString() || undefined,
              };
              storeCognitoTokens(sessionData);
              return isTokenExpired(sessionData.idToken) ? null : sessionData;
            }
          } catch (_) {
            // ignore
          }
        }
        if (storedTokens.refreshToken) {
          const refreshed = await refreshWithCognitoApi(
            String(storedTokens.refreshToken).trim()
          );
          if (refreshed && !isTokenExpired(refreshed.idToken)) {
            storeCognitoTokens(refreshed);
            return refreshed;
          }
        }
        // Session expired and could not refresh – clear and show login
        clearCognitoTokens();
        return null;
      }

      const sessionData = {
        idToken: String(storedTokens.idToken || "").trim(),
        accessToken: String(storedTokens.accessToken || "").trim(),
        refreshToken: storedTokens.refreshToken
          ? String(storedTokens.refreshToken).trim()
          : undefined,
      };
      return ensureValidToken(sessionData);
    }

    return null;
  }
};

/**
 * Get current authenticated user
 */
export const getCurrentCognitoUser = async () => {
  try {
    const user = await getCurrentUser();
    return user;
  } catch (error) {
    // Amplify may throw when session is only in localStorage (e.g. after refresh)
    if (import.meta.env.DEV) {
      console.debug("getCurrentUser:", (error as Error)?.message ?? error);
    }
    return null;
  }
};

/**
 * Start automatic token refresh
 * Checks every 4 minutes if tokens need refresh
 * Never triggers logout on failure — just logs and retries next interval
 */
export const startTokenRefresh = () => {
  // Clear existing interval if any
  stopTokenRefresh();

  console.log("Starting automatic token refresh...");

  // Check and refresh tokens every 4 minutes
  tokenRefreshInterval = setInterval(async () => {
    try {
      const tokens = getStoredCognitoTokens();
      if (tokens?.idToken) {
        // Check if token needs refresh (10 minutes before expiry)
        if (shouldRefreshToken(tokens.idToken)) {
          console.log("Auto-refreshing tokens...");
          try {
            const refreshed = await getCognitoSession(true);
            if (refreshed) {
              console.log("[Auth] ✅ Background token refresh succeeded");
              // Extend ablefield_session expiry on successful refresh
              const storedSession = localStorage.getItem("ablefield_session");
              if (storedSession) {
                try {
                  const session = JSON.parse(storedSession);
                  session.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
                  localStorage.setItem(
                    "ablefield_session",
                    JSON.stringify(session)
                  );
                } catch (_) {}
              }
            } else {
              console.warn(
                "[Auth] ⚠️ Background token refresh returned null, keeping existing tokens"
              );
            }
          } catch (refreshError) {
            console.warn(
              "[Auth] ⚠️ Background token refresh failed, will retry next interval:",
              refreshError
            );
          }
        }
      }
    } catch (error) {
      console.error("Error during automatic token refresh:", error);
    }
  }, 4 * 60 * 1000); // 4 minutes (more aggressive to beat 5-min buffer)

  // Also do an immediate check
  setTimeout(async () => {
    try {
      const tokens = getStoredCognitoTokens();
      if (tokens?.idToken && shouldRefreshToken(tokens.idToken)) {
        console.log("Initial token refresh...");
        try {
          await getCognitoSession(true);
        } catch (_) {
          console.warn(
            "[Auth] ⚠️ Initial token refresh failed, will retry next interval"
          );
        }
      }
    } catch (error) {
      console.error("Error during initial token refresh:", error);
    }
  }, 1000);
};

/**
 * Stop automatic token refresh
 */
export const stopTokenRefresh = () => {
  if (tokenRefreshInterval) {
    clearInterval(tokenRefreshInterval);
    tokenRefreshInterval = null;
    console.log("Stopped automatic token refresh");
  }
};

/**
 * Sign out from Cognito
 * Uses global sign out to invalidate all tokens
 */
export const signOutFromCognito = async () => {
  try {
    // Stop automatic token refresh
    stopTokenRefresh();

    // Global sign out invalidates all access and refresh tokens
    await signOut({ global: true });

    // Clear any local storage (cognito_tokens and Amplify-style keys)
    localStorage.removeItem("ablefield_session");
    clearCognitoTokens();

    console.log("Successfully signed out from Cognito");
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

/**
 * Store Cognito tokens in localStorage.
 * Preserves refreshToken and cognitoUsername when not provided (for Client with Secret refresh).
 */
export const storeCognitoTokens = (tokens: {
  idToken?: string;
  accessToken?: string;
  refreshToken?: string;
  cognitoUsername?: string;
}) => {
  const existing = getStoredCognitoTokens() || {};

  const newRefreshToken = tokens.refreshToken ?? existing.refreshToken;
  
  // Always try to extract username from ID token if not provided
  let newCognitoUsername = tokens.cognitoUsername ?? existing.cognitoUsername;
  if (!newCognitoUsername && tokens.idToken) {
    const extractedUsername = getUsernameFromIdToken(tokens.idToken);
    if (extractedUsername) {
      newCognitoUsername = extractedUsername;
      if (import.meta.env.DEV) {
        console.log("[Auth] Extracted username from ID token:", {
          username: extractedUsername.substring(0, 5) + "...",
        });
      }
    }
  }

  const toStore = {
    ...existing,
    ...tokens,
    refreshToken: newRefreshToken,
    ...(newCognitoUsername && { cognitoUsername: newCognitoUsername }),
  };

  localStorage.setItem("cognito_tokens", JSON.stringify(toStore));
  
  if (import.meta.env.DEV) {
    console.log("[Auth] Stored tokens:", {
      hasIdToken: !!toStore.idToken,
      hasAccessToken: !!toStore.accessToken,
      hasRefreshToken: !!toStore.refreshToken,
      hasCognitoUsername: !!toStore.cognitoUsername,
    });
  }
};

/** Prefix for Amplify-style Cognito keys in localStorage */
const COGNITO_STORAGE_PREFIX = "CognitoIdentityServiceProvider";

/**
 * Hydrate from Amplify-style keys when cognito_tokens is empty (e.g. after reload).
 * Ensures we never "lose" session when tokens exist under CognitoIdentityServiceProvider.*
 */
function getTokensFromAmplifyKeys(): {
  idToken?: string;
  accessToken?: string;
  refreshToken?: string;
  cognitoUsername?: string;
} | null {
  if (typeof window === "undefined" || !storedClientId) return null;
  const lastUser = localStorage.getItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.LastAuthUser`
  );
  if (!lastUser) return null;
  const idToken = localStorage.getItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.idToken`
  );
  const accessToken = localStorage.getItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.accessToken`
  );
  const refreshToken = localStorage.getItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.refreshToken`
  );
  if (!idToken && !accessToken && !refreshToken) return null;
  const cognitoUsername =
    (idToken && getUsernameFromIdToken(idToken)) || lastUser;
  const out = {
    idToken: idToken || undefined,
    accessToken: accessToken || undefined,
    refreshToken: refreshToken || undefined,
    cognitoUsername,
  };
  // Persist into cognito_tokens so future reads and refresh use one source
  localStorage.setItem("cognito_tokens", JSON.stringify(out));
  return out;
}

/**
 * Get stored Cognito tokens from localStorage.
 * If cognito_tokens is empty, tries to hydrate from Amplify-style keys so session survives reload.
 */
export const getStoredCognitoTokens = (): {
  idToken?: string;
  accessToken?: string;
  refreshToken?: string;
  cognitoUsername?: string;
} | null => {
  const stored = localStorage.getItem("cognito_tokens");
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  return getTokensFromAmplifyKeys();
};

/**
 * Clear Amplify-style Cognito keys for the configured client so session is fully cleared.
 */
function clearAmplifyStyleKeys(): void {
  if (typeof window === "undefined" || !storedClientId) return;
  const lastUser = localStorage.getItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.LastAuthUser`
  );
  localStorage.removeItem(
    `${COGNITO_STORAGE_PREFIX}.${storedClientId}.LastAuthUser`
  );
  if (lastUser) {
    localStorage.removeItem(
      `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.idToken`
    );
    localStorage.removeItem(
      `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.accessToken`
    );
    localStorage.removeItem(
      `${COGNITO_STORAGE_PREFIX}.${storedClientId}.${lastUser}.refreshToken`
    );
  }
}

/**
 * Clear stored Cognito tokens and Amplify-style keys so no stale session remains.
 */
export const clearCognitoTokens = () => {
  localStorage.removeItem("cognito_tokens");
  clearAmplifyStyleKeys();
};

/**
 * Verify email OTP code after sign in
 * Used when Cognito requires email verification
 */
export const verifyEmailOTP = async (
  username: string,
  code: string,
  session?: string | null
): Promise<{
  idToken: string;
  accessToken: string;
  refreshToken?: string;
}> => {
  if (!storedClientId || !storedRegion) {
    throw new Error("Cognito is not configured");
  }

  try {
    // If we have a session from the challenge, use RespondToAuthChallenge
    if (session) {
      const secretHash = storedClientSecret
        ? await computeSecretHash(username, storedClientId, storedClientSecret)
        : undefined;

      const response = await fetch(
        `https://cognito-idp.${storedRegion}.amazonaws.com/`,
        {
          method: "POST",
          headers: {
            "X-Amz-Target":
              "AWSCognitoIdentityProviderService.RespondToAuthChallenge",
            "Content-Type": "application/x-amz-json-1.1",
          },
          body: JSON.stringify({
            ClientId: storedClientId,
            ChallengeName: "EMAIL_OTP",
            Session: session,
            ChallengeResponses: {
              USERNAME: username,
              EMAIL_OTP_CODE: code,
              ...(secretHash && { SECRET_HASH: secretHash }),
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        const errorMessage =
          errorData.message || errorData.Message || "Failed to verify OTP";
        const errorType = errorData.__type || errorData._type || errorData.type;

        // Check if the error indicates that a client secret is required
        if (
          errorType === "NotAuthorizedException" &&
          (errorMessage.includes("secret") ||
            errorMessage.includes("SECRET_HASH"))
        ) {
          throw new Error(
            `Client secret required but not configured.\n\n` +
              `Your Cognito App Client "${storedClientId}" is configured with a client secret.\n` +
              `Please set VITE_COGNITO_CLIENT_SECRET in your environment variables.\n\n` +
              `Note: This is different from AWS_SECRET_ACCESS_KEY.\n` +
              `The Cognito client secret can be found in AWS Cognito Console > User Pools > App Clients.\n\n` +
              `Original error: ${errorMessage}`
          );
        }

        throw new Error(errorMessage);
      }

      const authResult = await response.json();

      if (authResult.AuthenticationResult) {
        const tokens = {
          idToken: authResult.AuthenticationResult.IdToken,
          accessToken: authResult.AuthenticationResult.AccessToken,
          refreshToken: authResult.AuthenticationResult.RefreshToken,
        };

        // Store tokens
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.${username}.idToken`,
          tokens.idToken
        );
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.${username}.accessToken`,
          tokens.accessToken
        );
        if (tokens.refreshToken) {
          localStorage.setItem(
            `CognitoIdentityServiceProvider.${storedClientId}.${username}.refreshToken`,
            tokens.refreshToken
          );
        }
        localStorage.setItem(
          `CognitoIdentityServiceProvider.${storedClientId}.LastAuthUser`,
          username
        );

        return {
          idToken: tokens.idToken,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        };
      }
    }

    // If no session, this means the user is not confirmed yet
    // Use ConfirmSignUp to verify the email
    const secretHash = storedClientSecret
      ? await computeSecretHash(username, storedClientId, storedClientSecret)
      : undefined;

    const response = await fetch(
      `https://cognito-idp.${storedRegion}.amazonaws.com/`,
      {
        method: "POST",
        headers: {
          "X-Amz-Target": "AWSCognitoIdentityProviderService.ConfirmSignUp",
          "Content-Type": "application/x-amz-json-1.1",
        },
        body: JSON.stringify({
          ClientId: storedClientId,
          Username: username,
          ConfirmationCode: code,
          ...(secretHash && { SecretHash: secretHash }),
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage =
        errorData.message || errorData.Message || "Failed to verify email";
      const errorType = errorData.__type || errorData._type || errorData.type;

      // Check if the error indicates that a client secret is required
      if (
        errorType === "NotAuthorizedException" &&
        (errorMessage.includes("secret") ||
          errorMessage.includes("SECRET_HASH"))
      ) {
        throw new Error(
          `Client secret required but not configured.\n\n` +
            `Your Cognito App Client "${storedClientId}" is configured with a client secret.\n` +
            `Please set VITE_COGNITO_CLIENT_SECRET in your environment variables.\n\n` +
            `Note: This is different from AWS_SECRET_ACCESS_KEY.\n` +
            `The Cognito client secret can be found in AWS Cognito Console > User Pools > App Clients.\n\n` +
            `Original error: ${errorMessage}`
        );
      }

      throw new Error(errorMessage);
    }

    // After confirming sign up, we need the user to sign in again with password
    // Return a special indicator that sign-in is needed
    throw new Error("EMAIL_VERIFIED_NEEDS_SIGNIN");
  } catch (error: any) {
    console.error("Error verifying email OTP:", error);
    // If error already has a message (from our specific error handling), preserve it
    if (error.message && error.message.includes("Client secret required")) {
      throw error;
    }
    throw new Error(error.message || "Failed to verify email code");
  }
};

/**
 * Resend email verification code
 */
export const resendEmailVerificationCode = async (
  username: string
): Promise<void> => {
  if (!storedClientId || !storedRegion) {
    throw new Error("Cognito is not configured");
  }

  try {
    const secretHash = storedClientSecret
      ? await computeSecretHash(username, storedClientId, storedClientSecret)
      : undefined;

    const response = await fetch(
      `https://cognito-idp.${storedRegion}.amazonaws.com/`,
      {
        method: "POST",
        headers: {
          "X-Amz-Target":
            "AWSCognitoIdentityProviderService.ResendConfirmationCode",
          "Content-Type": "application/x-amz-json-1.1",
        },
        body: JSON.stringify({
          ClientId: storedClientId,
          Username: username,
          ...(secretHash && { SecretHash: secretHash }),
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      const errorMessage =
        errorData.message ||
        errorData.Message ||
        "Failed to resend verification code";
      const errorType = errorData.__type || errorData._type || errorData.type;

      // Check if the error indicates that a client secret is required
      if (
        errorType === "NotAuthorizedException" &&
        (errorMessage.includes("secret") ||
          errorMessage.includes("SECRET_HASH"))
      ) {
        throw new Error(
          `Client secret required but not configured.\n\n` +
            `Your Cognito App Client "${storedClientId}" is configured with a client secret.\n` +
            `Please set VITE_COGNITO_CLIENT_SECRET in your environment variables.\n\n` +
            `Note: This is different from AWS_SECRET_ACCESS_KEY.\n` +
            `The Cognito client secret can be found in AWS Cognito Console > User Pools > App Clients.\n\n` +
            `Original error: ${errorMessage}`
        );
      }

      throw new Error(errorMessage);
    }
  } catch (error: any) {
    console.error("Error resending verification code:", error);
    // If error already has a message (from our specific error handling), preserve it
    if (error.message && error.message.includes("Client secret required")) {
      throw error;
    }
    throw new Error(error.message || "Failed to resend verification code");
  }
};
