import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { User as AuthUser } from '../../services/api/authApi';

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Helper function to load initial state
const loadInitialState = (): AuthState => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  
  let user = null;
  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch (e) {
      // Failed to parse user from localStorage
      localStorage.removeItem('user');
    }
  }

  // If we have a token but no user, we'll need to fetch the user data from /api/users/me
  const needsUserFetch = !!token && !user;
  
  return {
    user: user,
    token: token,
    isAuthenticated: !!token && !!user, // Only true if we have both token and user
    isLoading: needsUserFetch, // Set to true if we need to fetch user data
    error: null,
  };
};

const initialState: AuthState = loadInitialState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{ user: AuthUser; token: string }>) => {
      // Ensure we have a valid user ID
      if (!action.payload.user?.id) {
        state.error = 'Invalid user data received';
        state.isLoading = false;
        return;
      }
      
      // Extract permissions from roles if user has roles with permissions
      const userWithPermissions = { ...action.payload.user };
      if (userWithPermissions.roles && Array.isArray(userWithPermissions.roles)) {
        const permissions = new Set<string>();
        userWithPermissions.roles.forEach((role: any) => {
          if (role.permissions && Array.isArray(role.permissions)) {
            role.permissions.forEach((permission: any) => {
              permissions.add(permission.name);
            });
          }
        });
        userWithPermissions.permissions = Array.from(permissions);
      }
      
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = userWithPermissions;
      state.token = action.payload.token;
      state.error = null;
      
      // Store auth data in localStorage
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(userWithPermissions));
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      // Clear all auth related data
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.isLoading = false;
      
      // Clear all auth data from localStorage and sessionStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      localStorage.removeItem('persist:root');
      
      // Clear all session storage
      sessionStorage.clear();
      
      // Clear any service worker caches
      if ('caches' in window) {
        caches.keys().then(cacheNames => {
          cacheNames.forEach(cacheName => {
            caches.delete(cacheName);
          });
        });
      }
      
      // Force a hard reload to ensure all state is cleared
      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    },
    setUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  setUser,
  clearError,
} = authSlice.actions;

export default authSlice.reducer;
