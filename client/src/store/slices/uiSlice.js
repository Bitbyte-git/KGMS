import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    sidebarCollapsed: false,
    globalLoading: false,
  },
  reducers: {
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen; },
    setSidebarOpen(state, { payload }) { state.sidebarOpen = payload; },
    toggleSidebarCollapsed(state) { state.sidebarCollapsed = !state.sidebarCollapsed; },
    setGlobalLoading(state, { payload }) { state.globalLoading = payload; },
  },
});

export const { toggleSidebar, setSidebarOpen, toggleSidebarCollapsed, setGlobalLoading } = uiSlice.actions;
export default uiSlice.reducer;

export const selectSidebarOpen = (s) => s.ui.sidebarOpen;
export const selectSidebarCollapsed = (s) => s.ui.sidebarCollapsed;
