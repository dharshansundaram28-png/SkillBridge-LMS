import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import enrollmentService from "../services/enrollmentServices.js";

const initialState = {
  enrollments: [],
  currentEnrollment: null,
  isEnrolled: false,
  isLoading: false,
  isSuccess: false,
  isError: false,
  message: "",
};

const getCourseId = (enrollment) =>
  typeof enrollment?.course === "object"
    ? enrollment.course?._id
    : enrollment?.course;

export const enrollInCourse = createAsyncThunk(
  "enrollment/enroll",
  async (courseId, thunkAPI) => {
    try {
      return await enrollmentService.enrollInCourse(courseId);
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Enrollment failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const unenrollFromCourse = createAsyncThunk(
  "enrollment/unenroll",
  async (courseId, thunkAPI) => {
    try {
      const data = await enrollmentService.unenrollCourse(courseId);
      return { courseId, ...data };
    } catch (error) {
      const message =
        error.response?.data?.message || error.message || "Unenroll failed";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchMyEnrollments = createAsyncThunk(
  "enrollment/fetchMy",
  async (_, thunkAPI) => {
    try {
      return await enrollmentService.getMyEnrollments();
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to load enrollments";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const checkEnrollmentStatus = createAsyncThunk(
  "enrollment/checkStatus",
  async (courseId, thunkAPI) => {
    try {
      return await enrollmentService.checkEnrollment(courseId);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to check enrollment";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const toggleLessonCompletion = createAsyncThunk(
  "enrollment/toggleLesson",
  async ({ courseId, lessonId }, thunkAPI) => {
    try {
      return await enrollmentService.toggleLessonComplete(courseId, lessonId);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        "Failed to update lesson progress";
      return thunkAPI.rejectWithValue(message);
    }
  }
);

const enrollmentSlice = createSlice({
  name: "enrollment",
  initialState,
  reducers: {
    resetEnrollmentState: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(enrollInCourse.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(enrollInCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.isEnrolled = true;
        const created = action.payload?.enrollment || action.payload;
        state.currentEnrollment = created;
        if (created?._id) {
          const exists = state.enrollments.some((e) => e._id === created._id);
          if (!exists) state.enrollments.unshift(created);
        }
      })
      .addCase(enrollInCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(unenrollFromCourse.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(unenrollFromCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        const targetCourseId = String(action.payload?.courseId || "");
        const targetEnrollmentId = action.payload?.enrollmentId;

        state.enrollments = state.enrollments.filter((item) => {
          if (targetEnrollmentId && item._id === targetEnrollmentId) {
            return false;
          }
          return String(getCourseId(item)) !== targetCourseId;
        });

        const currentCourseId = String(getCourseId(state.currentEnrollment) || "");
        if (
          state.currentEnrollment?._id === targetEnrollmentId ||
          (targetCourseId && currentCourseId === targetCourseId)
        ) {
          state.currentEnrollment = null;
          state.isEnrolled = false;
        }
      })
      .addCase(unenrollFromCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(fetchMyEnrollments.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(fetchMyEnrollments.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.enrollments = Array.isArray(action.payload)
          ? action.payload
          : action.payload?.enrollments || [];
      })
      .addCase(fetchMyEnrollments.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(checkEnrollmentStatus.fulfilled, (state, action) => {
        state.isEnrolled = Boolean(action.payload?.enrolled);
        state.currentEnrollment = action.payload?.enrollment || null;
      })
      .addCase(toggleLessonCompletion.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(toggleLessonCompletion.fulfilled, (state, action) => {
        state.isLoading = false;
        const updated = action.payload?.enrollment || action.payload;
        if (!updated?._id) return;

        state.enrollments = state.enrollments.map((item) => {
          if (item._id !== updated._id) return item;

          const mergedCourse =
            typeof updated.course === "object" && updated.course !== null
              ? updated.course
              : item.course;

          return {
            ...item,
            ...updated,
            course: mergedCourse,
          };
        });

        if (state.currentEnrollment?._id === updated._id) {
          state.currentEnrollment = {
            ...state.currentEnrollment,
            ...updated,
            course:
              typeof updated.course === "object" && updated.course !== null
                ? updated.course
                : state.currentEnrollment.course,
          };
        }
      })
      .addCase(toggleLessonCompletion.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

export const { resetEnrollmentState } = enrollmentSlice.actions;
export default enrollmentSlice.reducer;