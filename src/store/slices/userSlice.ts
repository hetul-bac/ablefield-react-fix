import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getCurrentUserInfo } from "../../lib/api/auth";
import { UserInfo } from "../../types/api";

// Define the user state interface
interface UserState {
  userInfo: UserInfo | null;
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null; // timestamp of last successful fetch
}

// Initial state
const initialState: UserState = {
  userInfo: null,
  isLoading: false,
  error: null,
  lastFetched: null,
};

// Async thunk to fetch user info
export const fetchUserInfo = createAsyncThunk(
  "user/fetchUserInfo",
  async (_, { rejectWithValue }) => {
    try {
      console.log("[fetchUserInfo] Calling /api/auth/me/");
      const userInfo = await getCurrentUserInfo();
      console.log("[fetchUserInfo] Successfully fetched user info:", userInfo);
      return userInfo;
    } catch (error: any) {
      console.error("[fetchUserInfo] Error:", error);
      return rejectWithValue(
        error.message || "Failed to fetch user information"
      );
    }
  }
);

// User slice
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setUserInfo: (state, action: PayloadAction<UserInfo>) => {
      state.userInfo = action.payload;
      state.error = null;
      state.lastFetched = Date.now();
    },
    clearUserInfo: (state) => {
      state.userInfo = null;
      state.error = null;
      state.lastFetched = null;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserInfo.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserInfo.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userInfo = action.payload;
        state.error = null;
        state.lastFetched = Date.now();
      })
      .addCase(fetchUserInfo.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setUserInfo, clearUserInfo, setError } = userSlice.actions;
export default userSlice.reducer;

