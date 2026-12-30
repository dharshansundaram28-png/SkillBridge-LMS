import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import progressService from "../services/progressService";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export const fetchCourseProgress = createAsyncThunk(
  "progress/fetchCourse",
  async (courseId, thunkAPI) => {
    try {
      return await progressService.getCourseProgress(courseId);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to load course progress")
      );
    }
  }
);

export const markLessonComplete = createAsyncThunk(
  "progress/markComplete",
  async ({ courseId, lessonId }, thunkAPI) => {
    try {
      return await progressService.markLessonComplete(courseId, lessonId);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to mark lesson complete")
      );
    }
  }
);

export const unmarkLessonComplete = createAsyncThunk(
  "progress/unmarkComplete",
  async ({ courseId, lessonId }, thunkAPI) => {
    try {
      return await progressService.unmarkLessonComplete(courseId, lessonId);
    } catch (error) {
      return thunkAPI.rejectWithValue(
        getErrorMessage(error, "Failed to update lesson progress")
      );
    }
  }
);

const initialState = {
  completedLessons: [],
  totalLessons: 0,
  progressPercent: 0,
  loading: false,
  updating: false,
  error: null,
};

const applyProgressPayload = (state, payload) => {
  const data = payload?.data || payload?.progress || payload || {};
  state.completedLessons = Array.isArray(data.completedLessons)
    ? data.completedLessons.map(String)
    : [];
  if (typeof data.totalLessons === "number") {
    state.totalLessons = data.totalLessons;
  }
  state.progressPercent = Number(data.progressPercent ?? data.percent ?? 0);
};

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {
    clearProgress: () => initialState,
    clearProgressError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch course progress
      .addCase(fetchCourseProgress.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCourseProgress.fulfilled, (state, action) => {
        state.loading = false;
        applyProgressPayload(state, action.payload);
      })
      .addCase(fetchCourseProgress.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Mark complete
      .addCase(markLessonComplete.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(markLessonComplete.fulfilled, (state, action) => {
        state.updating = false;
        applyProgressPayload(state, action.payload);
      })
      .addCase(markLessonComplete.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      })

      // Unmark complete
      .addCase(unmarkLessonComplete.pending, (state) => {
        state.updating = true;
        state.error = null;
      })
      .addCase(unmarkLessonComplete.fulfilled, (state, action) => {
        state.updating = false;
        applyProgressPayload(state, action.payload);
      })
      .addCase(unmarkLessonComplete.rejected, (state, action) => {
        state.updating = false;
        state.error = action.payload;
      });
  },
});

export const { clearProgress, clearProgressError } = progressSlice.actions;
export default progressSlice.reducer;