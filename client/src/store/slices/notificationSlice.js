import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchNotifications = createAsyncThunk('notifications/fetch', async () => {
  const { data } = await api.get('/admin/notifications?limit=20&isRead=false');
  return data.data;
});

export const markNotificationRead = createAsyncThunk('notifications/markRead', async (id) => {
  await api.put(`/admin/notifications/${id}/read`);
  return id;
});

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
    isLoading: false,
  },
  reducers: {
    addNotification(state, action) {
      state.items.unshift(action.payload);
      state.unreadCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => { state.isLoading = true; })
      .addCase(fetchNotifications.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.items = Array.isArray(payload) ? payload : [];
        state.unreadCount = state.items.filter((n) => !n.isRead).length;
      })
      .addCase(fetchNotifications.rejected, (state) => { state.isLoading = false; })
      .addCase(markNotificationRead.fulfilled, (state, { payload }) => {
        const n = state.items.find((i) => i._id === payload);
        if (n && !n.isRead) { n.isRead = true; state.unreadCount = Math.max(0, state.unreadCount - 1); }
      });
  },
});

export const { addNotification } = notificationSlice.actions;
export default notificationSlice.reducer;

export const selectNotifications = (s) => s.notifications.items;
export const selectUnreadCount = (s) => s.notifications.unreadCount;
