import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    sessionStorage.setItem('kgms_auth_user', JSON.stringify(data.data.user));
    sessionStorage.setItem('kgms_auth_token', data.data.accessToken);
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid credentials or server unreachable');
  }
});

export const fetchMe = createAsyncThunk('auth/fetchMe', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/me');
    sessionStorage.setItem('kgms_auth_user', JSON.stringify(data.data));
    return data.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Session expired');
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await api.post('/auth/logout');
  } catch (_) {}
  sessionStorage.removeItem('kgms_auth_user');
  sessionStorage.removeItem('kgms_auth_token');
});

// Initial session check
const savedUser = (() => {
  try {
    const u = sessionStorage.getItem('kgms_auth_user');
    return u ? JSON.parse(u) : null;
  } catch (_) {
    return null;
  }
})();
const savedToken = sessionStorage.getItem('kgms_auth_token') || null;

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: savedUser,
    accessToken: savedToken,
    permissions: savedUser?.permissions || {},
    allowedEditions: savedUser?.allowedEditions || [],
    isAuthenticated: Boolean(savedUser && savedToken),
    isLoading: false,
    isInitializing: false,
    error: null,
  },
  reducers: {
    setAccessToken(state, action) {
      state.accessToken = action.payload;
    },
    clearAuth(state) {
      state.user = null;
      state.accessToken = null;
      state.permissions = {};
      state.allowedEditions = [];
      state.isAuthenticated = false;
      state.error = null;
    },
    setInitialized(state) {
      state.isInitializing = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        state.isLoading = false;
        state.user = payload.user;
        state.accessToken = payload.accessToken;
        state.permissions = payload.user?.permissions || { '*': ['*'] };
        state.allowedEditions = payload.user?.allowedEditions || ['HONDA', 'CUMMINS', 'SOLAR'];
        state.isAuthenticated = true;
        state.isInitializing = false;
      })
      .addCase(loginUser.rejected, (state, { payload }) => {
        state.isLoading = false;
        state.error = payload;
        state.isInitializing = false;
      })
      .addCase(fetchMe.fulfilled, (state, { payload }) => {
        state.user = payload;
        state.permissions = payload?.permissions || { '*': ['*'] };
        state.allowedEditions = payload?.allowedEditions || ['HONDA', 'CUMMINS', 'SOLAR'];
        state.isAuthenticated = true;
        state.isInitializing = false;
      })
      .addCase(fetchMe.rejected, (state) => {
        if (!state.user) {
          state.isAuthenticated = false;
        }
        state.isInitializing = false;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.permissions = {};
        state.allowedEditions = [];
        state.isAuthenticated = false;
      });
  },
});

export const { setAccessToken, clearAuth, setInitialized } = authSlice.actions;
export default authSlice.reducer;

// Selectors
export const selectUser = (s) => s.auth.user;
export const selectIsAuthenticated = (s) => s.auth.isAuthenticated;
export const selectIsInitializing = (s) => s.auth.isInitializing;
export const selectPermissions = (s) => s.auth.permissions;
export const selectAllowedEditions = (s) => s.auth.allowedEditions;
export const selectAccessToken = (s) => s.auth.accessToken;
export const selectAuthLoading = (s) => s.auth.isLoading;
export const selectAuthError = (s) => s.auth.error;
