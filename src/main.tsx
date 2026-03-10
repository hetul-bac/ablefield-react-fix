import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Provider } from "react-redux";
import App from "./App.tsx";
import { queryClient } from "./lib/react-query";
import { configureAmplify } from "./lib/auth";
import { store } from "./store/store";
import "./index.css";

// Configure AWS Amplify with Cognito
// Note: If your Cognito App Client has a client secret, set VITE_COGNITO_CLIENT_SECRET
// This is different from AWS_SECRET_ACCESS_KEY (which is for backend AWS API access)
const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID || "";
const userPoolClientId = import.meta.env.VITE_COGNITO_APP_CLIENT_ID || "";
const region = import.meta.env.VITE_COGNITO_REGION || "us-east-1";
const cognitoClientSecret =
  import.meta.env.VITE_COGNITO_CLIENT_SECRET || undefined;

// Debug: Log configuration (masks sensitive values)
if (import.meta.env.DEV) {
  console.log("🔧 Cognito Configuration:", {
    userPoolId: userPoolId ? `${userPoolId.substring(0, 15)}...` : "NOT SET",
    userPoolClientId: userPoolClientId
      ? `${userPoolClientId.substring(0, 15)}...`
      : "NOT SET",
    region: region || "NOT SET",
    hasClientSecret: !!cognitoClientSecret,
    clientType: cognitoClientSecret ? "Client with Secret" : "Public Client",
  });
}

configureAmplify({
  userPoolId,
  userPoolClientId,
  region,
  ...(cognitoClientSecret && { clientSecret: cognitoClientSecret }),
});

createRoot(document.getElementById("root")!).render(
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <App />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </Provider>
);
