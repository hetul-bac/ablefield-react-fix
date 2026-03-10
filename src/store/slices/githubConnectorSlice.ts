import { createSlice } from "@reduxjs/toolkit";

/** Connection IDs (GitHub connection UUIDs) for which the private key is expired or invalid */
interface GitHubConnectorState {
  expiredConnectionIds: string[];
}

const initialState: GitHubConnectorState = {
  expiredConnectionIds: [],
};

const githubConnectorSlice = createSlice({
  name: "githubConnector",
  initialState,
  reducers: {
    setGitHubConnectionExpired: (state, action: { payload: string }) => {
      const id = action.payload;
      if (!state.expiredConnectionIds.includes(id)) {
        state.expiredConnectionIds = [...state.expiredConnectionIds, id];
      }
    },
    clearGitHubConnectionExpired: (state, action: { payload: string }) => {
      state.expiredConnectionIds = state.expiredConnectionIds.filter(
        (cid) => cid !== action.payload
      );
    },
  },
});

export const { setGitHubConnectionExpired, clearGitHubConnectionExpired } =
  githubConnectorSlice.actions;
export default githubConnectorSlice.reducer;
