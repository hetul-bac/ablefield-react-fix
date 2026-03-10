import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { getProjects } from "../../lib/api/projects";
import { Project } from "../../types/api";

// Define the projects state interface
interface ProjectsState {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null; // timestamp of last successful fetch
  selectedProjectId: string | null;
}

// Initial state
const initialState: ProjectsState = {
  projects: [],
  isLoading: false,
  error: null,
  lastFetched: null,
  selectedProjectId: null,
};

// Async thunk to fetch projects
export const fetchProjects = createAsyncThunk(
  "projects/fetchProjects",
  async (companyId: string | undefined, { rejectWithValue }) => {
    try {
      console.log("[fetchProjects] Starting fetch with companyId:", companyId);
      const projects = await getProjects(companyId);
      console.log("[fetchProjects] Successfully fetched projects:", projects.length, "projects");
      return projects;
    } catch (error: any) {
      console.error("[fetchProjects] Error fetching projects:", error);
      return rejectWithValue(
        error.message || "Failed to fetch projects"
      );
    }
  }
);

// Projects slice
const projectsSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {
    setProjects: (state, action: PayloadAction<Project[]>) => {
      state.projects = action.payload;
      state.error = null;
      state.lastFetched = Date.now();
    },
    setSelectedProjectId: (state, action: PayloadAction<string | null>) => {
      state.selectedProjectId = action.payload;
    },
    clearProjects: (state) => {
      state.projects = [];
      state.error = null;
      state.lastFetched = null;
      state.selectedProjectId = null;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProjects.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.isLoading = false;
        state.projects = action.payload;
        state.error = null;
        state.lastFetched = Date.now();
      })
      .addCase(fetchProjects.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setProjects, setSelectedProjectId, clearProjects, setError } =
  projectsSlice.actions;
export default projectsSlice.reducer;
