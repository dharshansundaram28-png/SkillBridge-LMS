import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import courseReducer from "./courseSlice"
import enrollmentReducer from "./enrollmentSlice"
import progressReducer from "./progressSlice"

const store = configureStore({
  reducer: {
    auth: authReducer,
    courses: courseReducer,
    enrollment: enrollmentReducer,
    progress: progressReducer,
  },
});

export default store;