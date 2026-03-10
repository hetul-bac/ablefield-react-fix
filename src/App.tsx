import { useState, useEffect, type ReactNode } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useSearchParams,
} from "react-router-dom";
import { LoginPage } from "./components/LoginPage";
import { ForgotPasswordPage } from "./components/ForgotPasswordPage";
import { OrgAdminLoginPage } from "./components/OrgAdminLoginPage";
import { BillingAdminLoginPage } from "./components/BillingAdminLoginPage";
import { OTPVerificationPage } from "./components/OTPVerificationPage";
import { LandingPage } from "./components/LandingPage";
import { Toaster } from "./components/ui/sonner";
import { PricingPage } from "./components/PricingPage";
import { PermissionsPage } from "./components/PermissionsPage";
import { SitemapPage } from "./components/SitemapPage";
import { RoleAccessPage } from "./components/RoleAccessPage";
import { ProjectProvider } from "./lib/project-context";
import { UserProvider } from "./lib/user-context";
import { AppContent } from "./components/AppContent";
import { OnboardingPage } from "./components/OnboardingPage";
import { BillingPageV2 } from "./components/BillingPageV2Restructured";
import { GlobalCheckoutHandler } from "./components/GlobalCheckoutHandler";
import {
  getCurrentCognitoUser,
  getCognitoSession,
  getStoredCognitoTokens,
  signOutFromCognito,
  storeCognitoTokens,
  signInWithPassword,
  verifyEmailOTP,
  resendEmailVerificationCode,
  startTokenRefresh,
  stopTokenRefresh,
} from "./lib/auth";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { fetchUserInfo, clearUserInfo } from "./store/slices/userSlice";
import { fetchProjects, clearProjects } from "./store/slices/projectsSlice";
import {
  loginWithPassword,
  confirmLoginOtp,
  storeTokensFromBackendLogin,
  isLoginOtpRequired,
} from "./lib/api/auth";
import { getBillingCapabilities } from "./lib/api/billing";
import { showErrorToast, showSuccessToast } from "./lib/toast-notifications";
import { queryClient } from "./lib/react-query";
import { validateJiraConnectionsForOrg } from "./hooks/useJiraTicket";

type AuthStep = "login" | "emailVerification" | "authenticated";

interface UserData {
  name: string;
  email: string;
}

/** Minimal layout when admin has company but no subscription: only plan picker + logout (no dashboard). */
function PlanPickerOnlyLayout({
  children,
  onLogout,
}: {
  children: ReactNode;
  onLogout: () => void;
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col">
      <header className="border-b border-border bg-background px-4 py-3 flex items-center justify-between shrink-0">
        <h1 className="text-lg font-semibold">Choose a plan</h1>
        <button
          type="button"
          onClick={onLogout}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Log out
        </button>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}

// Inner component that can use useSearchParams (must be inside Router)
function AppContentWithAuth() {
  const [searchParams] = useSearchParams();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const dispatch = useAppDispatch();

  // Helper to get initial session
  const getInitialSession = () => {
    const storedSession = localStorage.getItem("ablefield_session");
    if (storedSession) {
      try {
        const session = JSON.parse(storedSession);
        if (session.username && session.expiresAt > Date.now()) {
          return session;
        } else {
          localStorage.removeItem("ablefield_session");
        }
      } catch (error) {
        localStorage.removeItem("ablefield_session");
      }
    }
    return null;
  };

  const initialSession = getInitialSession();

  const [authStep, setAuthStep] = useState<AuthStep>(
    initialSession ? "authenticated" : "login"
  );
  const [username, setUsername] = useState(initialSession?.username || "");
  const [userData, setUserData] = useState<UserData>({
    name: initialSession?.name || initialSession?.username || "",
    email: initialSession?.email || initialSession?.username || "",
  });
  const [userRole, setUserRole] = useState<string>(
    initialSession?.role || "orgAdmin"
  );
  // Email verification state
  const [emailVerificationUsername, setEmailVerificationUsername] =
    useState<string>("");
  const [emailVerificationSession, setEmailVerificationSession] = useState<
    string | null
  >(null);
  const [pendingPassword, setPendingPassword] = useState<string>("");
  const [pendingBackendOtp, setPendingBackendOtp] = useState(false);

  // Must be called unconditionally (before any early return) to satisfy Rules of Hooks
  const userInfo = useAppSelector((state) => state.user.userInfo);

  // Fetch projects on mount if user is already authenticated
  useEffect(() => {
    const fetchProjectsOnMount = async () => {
      if (authStep === "authenticated") {
        console.log(
          "[App] User already authenticated on mount, fetching projects"
        );

        // Start automatic token refresh for existing session
        startTokenRefresh();

        try {
          const userInfo = await dispatch(fetchUserInfo()).unwrap();
          // Invalidate React Query cache to keep it in sync with Redux
          queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
          const companyMembership = userInfo.company_memberships?.[0];
          const companyId =
            companyMembership?.id || companyMembership?.company_id;

          console.log(
            "[App] Fetching projects on mount with companyId:",
            companyId
          );
          await dispatch(fetchProjects(companyId)).unwrap();
          console.log("[App] Projects fetched successfully on mount");
          // Check JIRA connector token (expired or not) like /me
          if (companyId) {
            validateJiraConnectionsForOrg(companyId, userInfo?.id, dispatch);
            // Prefetch billing capabilities for connector/compliance purchase checks (same cache as compliance + connectors pages)
            queryClient.prefetchQuery({
              queryKey: ["billing-capabilities", companyId],
              queryFn: () => getBillingCapabilities(companyId),
            }).catch(() => {});
          }
        } catch (error) {
          console.error("[App] Error fetching projects on mount:", error);
        }
      }
    };

    fetchProjectsOnMount();
  }, []); // Run once on mount

  // Check for Cognito authentication on mount and handle OAuth callback
  useEffect(() => {
    const checkCognitoAuth = async () => {
      try {
        // Check if this is an OAuth callback (has code parameter)
        const code = searchParams.get("code");
        if (code) {
          // OAuth callback - tokens should be handled by Amplify automatically
          // Wait a bit for Amplify to process the callback
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }

        // Check if user is authenticated: Amplify user OR valid stored tokens
        let cognitoUser = await getCurrentCognitoUser();
        let session = await getCognitoSession(false);

        // If Amplify says no user but we have valid tokens (e.g. after refresh), treat as authenticated
        if (!cognitoUser && session?.idToken) {
          cognitoUser = { userId: "stored" } as any; // satisfy the branch below
        }
        if (!session?.idToken && !cognitoUser) {
          const stored = getStoredCognitoTokens();
          if (stored?.idToken) {
            session = await getCognitoSession(true);
          }
        }

        if (cognitoUser || session?.idToken) {
          const tokens = session || (await getCognitoSession());
          if (tokens?.accessToken || tokens?.idToken) {
            // Store tokens so API interceptor can attach them
            storeCognitoTokens(tokens);

            // If we already had a stored session (restore), just re-establish auth state
            // and let fetchProjectsOnMount handle /me + /projects once. Avoid duplicate calls and toast.
            if (initialSession) {
              setAuthStep("authenticated");
              startTokenRefresh();
              return;
            }

            // Fresh login: fetch user info and projects, then show toast once
            try {
              const userInfo = await dispatch(fetchUserInfo()).unwrap();
              queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

              let roleName = "Member";
              let companyMembership = null;

              if (userInfo.is_platform_super_admin) {
                roleName = "Platform Super Admin";
              } else {
                companyMembership = userInfo.company_memberships?.[0];
                roleName = companyMembership?.is_company_admin
                  ? "Company Admin"
                  : "Member";
              }

              setUsername(userInfo.full_name || userInfo.email);
              setUserData({
                name: userInfo.full_name || userInfo.email,
                email: userInfo.email,
              });
              setUserRole(roleName);

              const sessionData = {
                username: userInfo.full_name || userInfo.email,
                name: userInfo.full_name || userInfo.email,
                email: userInfo.email,
                role: roleName,
                userId: userInfo.id,
                cognitoUsername: userInfo.cognito_username,
                isPlatformSuperAdmin: userInfo.is_platform_super_admin || false,
                companyId: companyMembership?.company_id,
                companyName: companyMembership?.company_name,
                isCompanyAdmin: companyMembership?.is_company_admin || false,
                loginMethod: "cognito",
                expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
              };
              localStorage.setItem(
                "ablefield_session",
                JSON.stringify(sessionData)
              );

              const companyId =
                companyMembership?.id || companyMembership?.company_id;

              try {
                await dispatch(fetchProjects(companyId)).unwrap();
                if (companyId) {
                  validateJiraConnectionsForOrg(
                    companyId,
                    userInfo?.id,
                    dispatch
                  );
                  queryClient.prefetchQuery({
                    queryKey: ["billing-capabilities", companyId],
                    queryFn: () => getBillingCapabilities(companyId),
                  }).catch(() => {});
                }
              } catch (error) {
                console.error("[App] Error fetching projects:", error);
              }

              setAuthStep("authenticated");
              startTokenRefresh();

              showSuccessToast("Successfully authenticated");
            } catch (error) {
              console.error("Error fetching user info:", error);
              await signOutFromCognito();
              showErrorToast(
                "Failed to fetch user information. Please try again."
              );
            }
          }
        } else {
          // No Cognito user and no valid tokens — check for stored session (UI state only)
          const storedSession = getInitialSession();
          if (!storedSession) {
            setAuthStep("login");
          } else {
            // Have session but no tokens (e.g. tokens cleared) — force re-login to get tokens
            const hasTokens = getStoredCognitoTokens()?.idToken;
            if (!hasTokens) {
              localStorage.removeItem("ablefield_session");
              setAuthStep("login");
            }
          }
        }
      } catch (error) {
        console.error("Error checking Cognito auth:", error);
        // If error, fall back to stored session or login
        const storedSession = getInitialSession();
        if (!storedSession) {
          setAuthStep("login");
        }
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkCognitoAuth();
  }, [searchParams]);

  const handleUsernameLogin = async (
    enteredUsername: string,
    password: string
  ) => {
    try {
      // 1) Try backend login first (POST /api/auth/login/)
      try {
        const loginRes = await loginWithPassword(enteredUsername, password);

        if (isLoginOtpRequired(loginRes)) {
          setEmailVerificationUsername(enteredUsername);
          setEmailVerificationSession(loginRes.session);
          setPendingBackendOtp(true);
          setAuthStep("emailVerification");
          showSuccessToast(
            loginRes.message || "OTP code has been sent to your email."
          );
          return;
        }

        // Direct login success: store tokens and complete login
        storeTokensFromBackendLogin(loginRes);
        const userInfo = await dispatch(fetchUserInfo()).unwrap();
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

        let roleName = "Member";
        let companyMembership = null;
        if (userInfo.is_platform_super_admin) {
          roleName = "Platform Super Admin";
        } else {
          companyMembership = userInfo.company_memberships?.[0];
          if (companyMembership?.is_company_admin) {
            roleName = "Company Admin";
          } else if (userInfo.project_memberships?.[0]?.role?.name) {
            roleName = userInfo.project_memberships[0].role.name;
          } else {
            roleName = "Member";
          }
        }
        setUsername(userInfo.full_name || userInfo.email);
        setUserData({
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
        });
        setUserRole(roleName);
        const sessionData = {
          username: userInfo.full_name || userInfo.email,
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
          role: roleName,
          userId: userInfo.id,
          cognitoUsername: userInfo.cognito_username,
          isPlatformSuperAdmin: userInfo.is_platform_super_admin,
          companyId: companyMembership?.company_id,
          companyName: companyMembership?.company_name,
          isCompanyAdmin: companyMembership?.is_company_admin || false,
          loginMethod: "cognito",
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        };
        localStorage.setItem("ablefield_session", JSON.stringify(sessionData));
        const companyId =
          companyMembership?.id || companyMembership?.company_id;
        try {
          await dispatch(fetchProjects(companyId)).unwrap();
          if (companyId) {
            validateJiraConnectionsForOrg(companyId, userInfo?.id, dispatch);
            queryClient.prefetchQuery({
              queryKey: ["billing-capabilities", companyId],
              queryFn: () => getBillingCapabilities(companyId),
            }).catch(() => {});
          }
        } catch (err) {
          console.error("[App] Error fetching projects:", err);
        }
        setAuthStep("authenticated");
        showSuccessToast("Successfully logged in");
        return;
      } catch (backendErr: any) {
        // Backend login failed (e.g. 401, 5xx); fall back to Cognito
        if (import.meta.env.DEV) {
          console.log("Backend login failed, trying Cognito:", backendErr);
        }
      }

      // 2) Sign in with Cognito using username/email and password
      const result = await signInWithPassword(enteredUsername, password);

      console.log("Sign in result:", result);

      // Check if email verification is required
      if (
        "requiresEmailVerification" in result &&
        result.requiresEmailVerification
      ) {
        console.log("Email verification required, showing OTP form");
        setEmailVerificationUsername(result.username);
        setEmailVerificationSession(result.session);
        setPendingPassword(password);
        setPendingBackendOtp(false);
        setAuthStep("emailVerification");

        // For EMAIL_OTP challenge (session exists), Cognito already sent the code automatically
        // Only call resendEmailVerificationCode for UserNotConfirmedException (session is null)
        if (result.session) {
          // EMAIL_OTP challenge - code already sent by Cognito
          showSuccessToast("Authentication code sent to your email");
        } else {
          // UserNotConfirmedException - need to manually send confirmation code
          try {
            await resendEmailVerificationCode(result.username);
            showSuccessToast("Verification code sent to your email");
          } catch (error) {
            console.error("Error sending verification code:", error);
            // Continue anyway - user can request resend
          }
        }
        return;
      }

      // Normal sign-in success
      const tokens = result as {
        idToken: string;
        accessToken: string;
        refreshToken?: string;
      };

      if (!tokens?.accessToken) {
        showErrorToast(
          "Failed to authenticate. Please check your credentials."
        );
        return;
      }

      // Store tokens
      storeCognitoTokens(tokens);

      // Fetch user info from backend using Redux
      try {
        const userInfo = await dispatch(fetchUserInfo()).unwrap();
        // Invalidate React Query cache to keep it in sync with Redux
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

        // Handle super admin users (they don't have company memberships)
        let roleName = "Member";
        let companyMembership = null;

        if (userInfo.is_platform_super_admin) {
          roleName = "Platform Super Admin";
        } else {
          // Get user's company (user belongs to only ONE company)
          companyMembership = userInfo.company_memberships?.[0];
          // Roles are no longer assigned at company level, get from project_memberships
          if (companyMembership?.is_company_admin) {
            roleName = "Company Admin";
          } else if (userInfo.project_memberships?.[0]?.role?.name) {
            roleName = userInfo.project_memberships[0].role.name;
          } else {
            roleName = "Member";
          }
        }

        // Update state with user info from backend
        setUsername(userInfo.full_name || userInfo.email);
        setUserData({
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
        });
        setUserRole(roleName);

        // Save session with full user info
        const sessionData = {
          username: userInfo.full_name || userInfo.email,
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
          role: roleName,
          userId: userInfo.id,
          cognitoUsername: userInfo.cognito_username,
          isPlatformSuperAdmin: userInfo.is_platform_super_admin,
          companyId: companyMembership?.company_id,
          companyName: companyMembership?.company_name,
          isCompanyAdmin: companyMembership?.is_company_admin || false,
          loginMethod: "cognito",
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        };
        localStorage.setItem("ablefield_session", JSON.stringify(sessionData));

        // Fetch projects after user info is loaded
        // companyMembership.id is the company_id according to the API structure
        const companyId =
          companyMembership?.id || companyMembership?.company_id;

        console.log("[App] Fetching projects after /me API (username login)", {
          companyMembership,
          companyId,
          isPlatformSuperAdmin: userInfo.is_platform_super_admin,
        });

        try {
          // Fetch projects - API accepts undefined companyId for super admins
          await dispatch(fetchProjects(companyId)).unwrap();
          console.log("[App] Projects fetched successfully");
          // Check JIRA connector token (expired or not) like /me
          if (companyId) {
            validateJiraConnectionsForOrg(companyId, userInfo?.id, dispatch);
            queryClient.prefetchQuery({
              queryKey: ["billing-capabilities", companyId],
              queryFn: () => getBillingCapabilities(companyId),
            }).catch(() => {});
          }
        } catch (error) {
          console.error("[App] Error fetching projects:", error);
          // Don't block authentication if projects fail to load
        }

        setAuthStep("authenticated");
        showSuccessToast("Successfully logged in");
      } catch (error) {
        console.error("Error fetching user info:", error);
        // If backend call fails, sign out from Cognito
        await signOutFromCognito();
        showErrorToast("Failed to fetch user information. Please try again.");
      }
    } catch (error: any) {
      console.error("Error signing in:", error);
      console.error("Error details:", {
        message: error.message,
        name: error.name,
        stack: error.stack,
      });

      // Check if this is actually an email verification requirement that was thrown as an error
      if (
        error.message?.includes("UserNotConfirmed") ||
        error.message?.includes("not confirmed")
      ) {
        console.log(
          "Detected UserNotConfirmed in error message, showing OTP form"
        );
        setEmailVerificationUsername(enteredUsername);
        setEmailVerificationSession(null);
        setPendingPassword(password);
        setAuthStep("emailVerification");
        // Automatically send verification code
        try {
          await resendEmailVerificationCode(enteredUsername);
          showSuccessToast("Verification code sent to your email");
        } catch (resendError) {
          console.error("Error sending verification code:", resendError);
          // Continue anyway - user can request resend
        }
        return;
      }

      const errorMessage =
        error.message || "Failed to sign in. Please check your credentials.";
      showErrorToast(errorMessage);
    }
  };

  const handleVerifyEmailOTP = async (code: string) => {
    try {
      // Backend OTP flow (POST /api/auth/login/confirm-otp/)
      if (pendingBackendOtp && emailVerificationSession) {
        const loginRes = await confirmLoginOtp(
          emailVerificationUsername,
          emailVerificationSession,
          code
        );
        storeTokensFromBackendLogin(loginRes);
        setPendingBackendOtp(false);
        setEmailVerificationUsername("");
        setEmailVerificationSession(null);

        const userInfo = await dispatch(fetchUserInfo()).unwrap();
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
        let roleName = "Member";
        let companyMembership = null;
        if (userInfo.is_platform_super_admin) {
          roleName = "Platform Super Admin";
        } else {
          companyMembership = userInfo.company_memberships?.[0];
          if (companyMembership?.is_company_admin) {
            roleName = "Company Admin";
          } else if (userInfo.project_memberships?.[0]?.role?.name) {
            roleName = userInfo.project_memberships[0].role.name;
          } else {
            roleName = "Member";
          }
        }
        setUsername(userInfo.full_name || userInfo.email);
        setUserData({
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
        });
        setUserRole(roleName);
        const sessionData = {
          username: userInfo.full_name || userInfo.email,
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
          role: roleName,
          userId: userInfo.id,
          cognitoUsername: userInfo.cognito_username,
          isPlatformSuperAdmin: userInfo.is_platform_super_admin,
          companyId: companyMembership?.company_id,
          companyName: companyMembership?.company_name,
          isCompanyAdmin: companyMembership?.is_company_admin || false,
          loginMethod: "cognito",
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        };
        localStorage.setItem("ablefield_session", JSON.stringify(sessionData));
        const companyIdForProjects =
          companyMembership?.id || companyMembership?.company_id;
        try {
          await dispatch(fetchProjects(companyIdForProjects)).unwrap();
          if (companyIdForProjects) {
            validateJiraConnectionsForOrg(
              companyIdForProjects,
              userInfo?.id,
              dispatch
            );
            queryClient.prefetchQuery({
              queryKey: ["billing-capabilities", companyIdForProjects],
              queryFn: () => getBillingCapabilities(companyIdForProjects),
            }).catch(() => {});
          }
        } catch (err) {
          console.error("[App] Error fetching projects:", err);
        }
        setAuthStep("authenticated");
        showSuccessToast("Successfully logged in");
        setPendingPassword("");
        return;
      }

      // Cognito email verification flow
      const tokens = await verifyEmailOTP(
        emailVerificationUsername,
        code,
        emailVerificationSession
      );

      // If we get EMAIL_VERIFIED_NEEDS_SIGNIN error, sign in again with stored password
      if (!tokens?.accessToken && pendingPassword) {
        // Email was verified, now sign in again
        await handleUsernameLogin(emailVerificationUsername, pendingPassword);
        return;
      }

      if (!tokens?.accessToken) {
        showErrorToast("Failed to verify email. Please try again.");
        return;
      }

      // Store tokens
      storeCognitoTokens(tokens);

      // Fetch user info from backend using Redux
      try {
        const userInfo = await dispatch(fetchUserInfo()).unwrap();
        // Invalidate React Query cache to keep it in sync with Redux
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] });

        // Handle super admin users (they don't have company memberships)
        let roleName = "Member";
        let companyMembership = null;

        if (userInfo.is_platform_super_admin) {
          roleName = "Platform Super Admin";
        } else {
          // Get user's company (user belongs to only ONE company)
          companyMembership = userInfo.company_memberships?.[0];
          // Roles are no longer assigned at company level, get from project_memberships
          if (companyMembership?.is_company_admin) {
            roleName = "Company Admin";
          } else if (userInfo.project_memberships?.[0]?.role?.name) {
            roleName = userInfo.project_memberships[0].role.name;
          } else {
            roleName = "Member";
          }
        }

        // Update state with user info from backend
        setUsername(userInfo.full_name || userInfo.email);
        setUserData({
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
        });
        setUserRole(roleName);

        // Save session with full user info
        const sessionData = {
          username: userInfo.full_name || userInfo.email,
          name: userInfo.full_name || userInfo.email,
          email: userInfo.email,
          role: roleName,
          userId: userInfo.id,
          cognitoUsername: userInfo.cognito_username,
          isPlatformSuperAdmin: userInfo.is_platform_super_admin,
          companyId: companyMembership?.company_id,
          companyName: companyMembership?.company_name,
          isCompanyAdmin: companyMembership?.is_company_admin || false,
          loginMethod: "cognito",
          expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        };
        localStorage.setItem("ablefield_session", JSON.stringify(sessionData));

        // Fetch projects after user info is loaded
        // companyMembership.id is the company_id according to the API structure
        const companyIdForProjects =
          companyMembership?.id || companyMembership?.company_id;

        console.log(
          "[App] Fetching projects after /me API (email verification)",
          {
            companyMembership,
            companyId: companyIdForProjects,
            isPlatformSuperAdmin: userInfo.is_platform_super_admin,
          }
        );

        try {
          // Fetch projects - API accepts undefined companyId for super admins
          await dispatch(fetchProjects(companyIdForProjects)).unwrap();
          console.log("[App] Projects fetched successfully");
          // Check JIRA connector token (expired or not) like /me
          if (companyIdForProjects) {
            validateJiraConnectionsForOrg(
              companyIdForProjects,
              userInfo?.id,
              dispatch
            );
            queryClient.prefetchQuery({
              queryKey: ["billing-capabilities", companyIdForProjects],
              queryFn: () => getBillingCapabilities(companyIdForProjects),
            }).catch(() => {});
          }
        } catch (error) {
          console.error("[App] Error fetching projects:", error);
          // Don't block authentication if projects fail to load
        }

        // Clear email verification state
        setEmailVerificationUsername("");
        setEmailVerificationSession(null);
        setPendingPassword("");

        setAuthStep("authenticated");
        showSuccessToast("Email verified successfully. You are now logged in.");
      } catch (error) {
        console.error("Error fetching user info:", error);
        await signOutFromCognito();
        showErrorToast("Failed to fetch user information. Please try again.");
      }
    } catch (error: any) {
      console.error("Error verifying email OTP:", error);
      if (error.message === "EMAIL_VERIFIED_NEEDS_SIGNIN" && pendingPassword) {
        // Email was verified, now sign in again
        await handleUsernameLogin(emailVerificationUsername, pendingPassword);
      } else {
        const errorMessage =
          error.message || "Failed to verify email code. Please try again.";
        showErrorToast(errorMessage);
      }
    }
  };

  const handleResendVerificationCode = async () => {
    try {
      // For EMAIL_OTP challenge (session exists), re-initiate auth to get new code
      // For UserNotConfirmedException (session is null), use ResendConfirmationCode
      if (emailVerificationSession && pendingPassword) {
        // Re-initiate authentication to trigger a new EMAIL_OTP code
        const result = await signInWithPassword(
          emailVerificationUsername,
          pendingPassword
        );
        if (
          "requiresEmailVerification" in result &&
          result.requiresEmailVerification
        ) {
          setEmailVerificationSession(result.session);
          showSuccessToast("Authentication code resent to your email");
        }
      } else {
        // For account confirmation, use ResendConfirmationCode API
        await resendEmailVerificationCode(emailVerificationUsername);
        showSuccessToast("Verification code resent to your email");
      }
    } catch (error: any) {
      console.error("Error resending verification code:", error);
      showErrorToast(error.message || "Failed to resend verification code");
    }
  };

  const handleMicrosoftLogin = async () => {
    try {
      // Initiate Cognito OAuth flow
      // This will redirect to Cognito hosted UI
      const { signInWithRedirect } = await import("aws-amplify/auth");
      await signInWithRedirect({
        provider: { custom: "Microsoft" },
      });
    } catch (error) {
      console.error("Error initiating Cognito OAuth:", error);
      showErrorToast("Failed to initiate login. Please try again.");
    }
  };

  const handleQuickRoleLogin = (role: string) => {
    const name = "Ravikant";

    setUsername(name);
    setUserData({
      name: name,
      email: `${role}@ablefield.com`,
    });
    setUserRole(role);
    setAuthStep("authenticated");

    const session = {
      username: name,
      name: name,
      email: `${role}@ablefield.com`,
      role: role,
      loginMethod: "quick",
      expiresAt: Date.now() + 24 * 60 * 60 * 1000,
    };
    localStorage.setItem("ablefield_session", JSON.stringify(session));
  };

  const handleLogout = () => {
    // Set login step first so UI switches immediately (before Redux re-render)
    setAuthStep("login");
    setUsername("");
    setUserData({ name: "", email: "" });
    setUserRole("orgAdmin");
    localStorage.removeItem("ablefield_session");
    localStorage.removeItem("cognito_tokens");

    // Stop token refresh immediately so no background work continues
    stopTokenRefresh();

    // Clear Redux state (may trigger re-render before setState above commits; we show login when userInfo === null)
    dispatch(clearUserInfo());
    dispatch(clearProjects());

    // Clear React Query cache
    queryClient.clear();
    queryClient.removeQueries();

    // Sign out from Cognito in the background (don't block UI on network)
    getCurrentCognitoUser()
      .then((cognitoUser) => {
        if (cognitoUser) {
          return signOutFromCognito();
        }
      })
      .catch((error) => {
        console.error("Error signing out from Cognito:", error);
      });
  };

  const handleUpdateProfile = (data: UserData) => {
    setUserData(data);
    setUsername(data.name);

    const storedSession = localStorage.getItem("ablefield_session");
    if (storedSession) {
      const session = JSON.parse(storedSession);
      session.name = data.name;
      session.username = data.name;
      session.email = data.email;
      localStorage.setItem("ablefield_session", JSON.stringify(session));
    }
  };

  // Single loading state: while checking auth or while fetching user info after auth (no second loading screen)
  const isInitialLoading =
    isCheckingAuth || (authStep === "authenticated" && userInfo === null);
  if (isInitialLoading) {
    return (
      <div className='min-h-screen flex items-center justify-center bg-background'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto' />
          <p className='mt-4 text-gray-600 dark:text-gray-400'>Loading...</p>
        </div>
      </div>
    );
  }

  // Show email verification page if needed
  if (authStep === "emailVerification") {
    return (
      <>
        <OTPVerificationPage
          username={emailVerificationUsername}
          onVerifySuccess={(code: string) => handleVerifyEmailOTP(code)}
          onBack={() => {
            setAuthStep("login");
            setEmailVerificationUsername("");
            setEmailVerificationSession(null);
            setPendingPassword("");
            setPendingBackendOtp(false);
          }}
          onResendCode={
            pendingBackendOtp ? undefined : handleResendVerificationCode
          }
        />
        <Toaster />
      </>
    );
  }

  // Show login pages if not authenticated, or if user just logged out (userInfo cleared before authStep updates).
  // When restoring session on refresh we have initialSession and userInfo null briefly — don't show login then (show loading below).
  const isLoggedOutNoSession =
    authStep === "login" ||
    (authStep === "authenticated" && userInfo === null && !initialSession);
  if (isLoggedOutNoSession) {
    return (
      <Routes>
        {/* Public routes accessible without login */}

        {/* Role-specific login pages */}
        <Route
          path='/login/billing'
          element={
            <>
              <BillingAdminLoginPage
                onLoginSuccess={handleUsernameLogin}
                onMicrosoftLogin={handleMicrosoftLogin}
                onQuickRoleLogin={handleQuickRoleLogin}
              />
              <Toaster />
            </>
          }
        />

        <Route
          path='/login/admin'
          element={
            <>
              <OrgAdminLoginPage
                onLoginSuccess={handleUsernameLogin}
                onMicrosoftLogin={handleMicrosoftLogin}
                onQuickRoleLogin={handleQuickRoleLogin}
              />
              <Toaster />
            </>
          }
        />

        {/* Public Routes - Accessible before login */}
        <Route
          path='/permissions'
          element={
            <>
              <PermissionsPage />
              <Toaster />
            </>
          }
        />
        <Route
          path='/sitemap'
          element={
            <>
              <SitemapPage />
              <Toaster />
            </>
          }
        />
        <Route
          path='/role-access'
          element={
            <>
              <RoleAccessPage />
              <Toaster />
            </>
          }
        />

        {/* Landing Page - Default route */}
        <Route
          path='/'
          element={
            <>
              <LandingPage />
              <Toaster />
            </>
          }
        />

        {/* Pricing Page - Public route */}
        <Route
          path='/pricing'
          element={
            <>
              <PricingPage />
              <Toaster />
            </>
          }
        />

        {/* Login page */}
        <Route
          path='/login'
          element={
            <>
              <LoginPage
                onLoginSuccess={handleUsernameLogin}
                onMicrosoftLogin={handleMicrosoftLogin}
                onQuickRoleLogin={handleQuickRoleLogin}
              />
              <Toaster />
            </>
          }
        />

        {/* Forgot password */}
        <Route
          path='/forgot-password'
          element={
            <>
              <ForgotPasswordPage />
              <Toaster />
            </>
          }
        />

        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    );
  }

  // Authenticated: decide onboarding vs main app from GET /api/auth/me (onboarding_required, company_memberships)
  // (Loading state already handled above by isInitialLoading.)

  // No company: show onboarding (create company / first-time checkout)
  if (userInfo?.onboarding_required === true) {
    return (
      <>
        <GlobalCheckoutHandler />
        <Routes>
          <Route
            path='/onboarding'
            element={
              <>
                <OnboardingPage />
                <Toaster />
              </>
            }
          />
          <Route path='*' element={<Navigate to='/onboarding' replace />} />
        </Routes>
      </>
    );
  }

  // Has company but no subscription: show only plan picker until admin buys a plan (no dashboard)
  const hasSubscription = userInfo?.company_memberships?.[0]?.has_subscription;
  if (!userInfo?.is_platform_super_admin && hasSubscription !== true) {
    return (
      <>
        <GlobalCheckoutHandler />
        <UserProvider>
          <Toaster />
          <Routes>
            <Route
              path='/settings/billing'
              element={
                <PlanPickerOnlyLayout onLogout={handleLogout}>
                  <BillingPageV2 userRole='orgAdmin' />
                </PlanPickerOnlyLayout>
              }
            />
            <Route path='*' element={<Navigate to='/settings/billing' replace />} />
          </Routes>
        </UserProvider>
      </>
    );
  }

  // Has company and subscription: show main application
  return (
    <>
      <GlobalCheckoutHandler />
      <UserProvider>
        <ProjectProvider>
          <Routes>
            <Route
              path='/*'
              element={
                <AppContent
                  username={username}
                  userRole={userRole}
                  userData={userData}
                  onLogout={handleLogout}
                  onUpdateProfile={handleUpdateProfile}
                />
              }
            />
          </Routes>
        </ProjectProvider>
      </UserProvider>
    </>
  );
}

// Main App component with Router
function App() {
  return (
    <BrowserRouter>
      <AppContentWithAuth />
    </BrowserRouter>
  );
}

export default App;
