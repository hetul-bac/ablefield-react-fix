import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../lib/api";

export interface JiraUserRedux {
  account_id: string;
  user_name: string;
  emailAddress?: string;
  avatarUrls?: {
    "16x16"?: string;
    "24x24"?: string;
    "32x32"?: string;
    "48x48"?: string;
  };
  [key: string]: unknown;
}

interface JiraUsersByConnection {
  users: JiraUserRedux[];
  isLoading: boolean;
  error: string | null;
}

interface JiraUsersState {
  byConnectionId: Record<string, JiraUsersByConnection>;
  /** Connection IDs for which the JIRA token is expired (valid: false from validate-token) */
  expiredConnectionIds: string[];
}

const initialState: JiraUsersState = {
  byConnectionId: {},
  expiredConnectionIds: [],
};

export const fetchJiraUsersForConnection = createAsyncThunk(
  "jiraUsers/fetchForConnection",
  async (connectionId: string, { rejectWithValue }) => {
    try {
      const { data } = await api.get<{
        success: boolean;
        users?: JiraUserRedux[];
        message?: string;
      }>(`/api/jira-ticket/users?connection_id=${connectionId}`);
      if (!data.success || !data.users) {
        return rejectWithValue(data.message ?? "Failed to fetch Jira users");
      }
      return { connectionId, users: data.users };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ??
          error?.message ??
          "Failed to fetch Jira users"
      );
    }
  }
);

const jiraUsersSlice = createSlice({
  name: "jiraUsers",
  initialState,
  reducers: {
    clearJiraUsersForConnection: (state, action: { payload: string }) => {
      delete state.byConnectionId[action.payload];
    },
    clearAllJiraUsers: () => initialState,
    setJiraConnectionExpired: (state, action: { payload: string }) => {
      const id = action.payload;
      if (!state.expiredConnectionIds.includes(id)) {
        state.expiredConnectionIds = [...state.expiredConnectionIds, id];
      }
    },
    clearJiraConnectionExpired: (state, action: { payload: string }) => {
      state.expiredConnectionIds = state.expiredConnectionIds.filter(
        (id) => id !== action.payload
      );
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJiraUsersForConnection.pending, (state, action) => {
        const id = action.meta.arg;
        if (!state.byConnectionId[id]) {
          state.byConnectionId[id] = {
            users: [],
            isLoading: true,
            error: null,
          };
        } else {
          state.byConnectionId[id].isLoading = true;
          state.byConnectionId[id].error = null;
        }
      })
      .addCase(fetchJiraUsersForConnection.fulfilled, (state, action) => {
        const { connectionId, users } = action.payload;
        state.byConnectionId[connectionId] = {
          users,
          isLoading: false,
          error: null,
        };
      })
      .addCase(fetchJiraUsersForConnection.rejected, (state, action) => {
        const id = action.meta.arg;
        if (state.byConnectionId[id]) {
          state.byConnectionId[id].isLoading = false;
          state.byConnectionId[id].error =
            (action.payload as string) ?? "Failed to fetch";
        }
      });
  },
});

export const {
  clearJiraUsersForConnection,
  clearAllJiraUsers,
  setJiraConnectionExpired,
  clearJiraConnectionExpired,
} = jiraUsersSlice.actions;
export default jiraUsersSlice.reducer;
