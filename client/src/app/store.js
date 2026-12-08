import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/slices/authSlice';
import editionReducer from '../store/slices/editionSlice';
import notificationReducer from '../store/slices/notificationSlice';
import uiReducer from '../store/slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    edition: editionReducer,
    notifications: notificationReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }),
});

export default store;
