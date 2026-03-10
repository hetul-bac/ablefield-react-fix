import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./slices/userSlice";
import projectsReducer from "./slices/projectsSlice";
import jiraUsersReducer from "./slices/jiraUsersSlice";
import githubConnectorReducer from "./slices/githubConnectorSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    projects: projectsReducer,
    jiraUsers: jiraUsersReducer,
    githubConnector: githubConnectorReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
