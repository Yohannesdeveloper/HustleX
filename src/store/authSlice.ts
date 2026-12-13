import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import apiService from "../services/api";
import { clearPersistedActiveRole, persistActiveRole, readPersistedActiveRole, ActiveRole } from "../utils/activeRole";

interface User {
  _id: string;
  email: string;
  roles: string[];
  currentRole: string;
  role: string; // For backward compatibility
  profile?: any;
  hasCompanyProfile?: boolean; // For client profile completion check
  subscription?: any;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  authInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  isAuthenticated: false,
  authInitialized: false,
};

// Helper to check and sync persisted role
const syncPersistedRole = async (user: User): Promise<User> => {
  try {
    // Admin accounts should not be switched to a non-admin persisted role
    if (user.roles.includes("admin")) {
      return user;
    }

    // Don't auto-switch role if user is on job-details page to avoid navigation flicker
    const currentPath = typeof window !== "undefined" ? window.location.pathname : "";
    console.log("[syncPersistedRole] Current path:", currentPath, "user.currentRole:", user.currentRole);
    
    if (currentPath.startsWith("/job-details/")) {
      console.log("[syncPersistedRole] Skipping role switch on job-details page to avoid navigation flicker");
      return user;
    }

    const persistedRole = readPersistedActiveRole();
    console.log("[syncPersistedRole] Persisted role:", persistedRole);
    
    if (
      persistedRole &&
      !user.roles.includes("admin") &&
      user.roles.includes(persistedRole) &&
      user.currentRole !== persistedRole &&
      // Don't try to switch to admin via API (since API doesn't support it)
      persistedRole !== "admin"
    ) {
      console.log("[syncPersistedRole] Switching role from", user.currentRole, "to", persistedRole);
      // Switch to persisted role
      return await apiService.switchRole(persistedRole as "freelancer" | "client");
    }
  } catch (error) {
    console.error("Failed to sync persisted role, using current role:", error);
  }
  return user;
};

async function tryTelegramMiniAppLogin(): Promise<User | null> {
  const initData =
    typeof window !== "undefined" ? window.Telegram?.WebApp?.initData : undefined;
  if (!initData) return null;

  try {
    const loginResult = await apiService.telegramLogin({ initData });
    if ("needsRegistration" in loginResult && loginResult.needsRegistration) {
      return null;
    }
    if ("user" in loginResult && loginResult.user) {
      return await syncPersistedRole(loginResult.user);
    }
  } catch (error) {
    console.error("Telegram Mini App login failed:", error);
  }
  return null;
}

// Async thunks
export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async (_, { rejectWithValue }) => {
    const authTimeoutMs = 8000;

    try {
      if (apiService.isAuthenticated()) {
        apiService.clearUserCache();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(() => reject(new Error("Auth check timeout")), authTimeoutMs)
        );

        const userPromise = apiService.getCurrentUser();
        let currentUser = (await Promise.race([userPromise, timeoutPromise])) as User;
        currentUser = await syncPersistedRole(currentUser);
        return currentUser;
      }

      return await tryTelegramMiniAppLogin();
    } catch (error: any) {
      console.error("Auth check failed:", error);
      const telegramUser = await tryTelegramMiniAppLogin();
      if (telegramUser) return telegramUser;

      // Preserve existing user state on transient failures (timeout / 503 / network)
      // when the token is still present (the 401 interceptor clears invalid tokens).
      if (apiService.isAuthenticated()) {
        return rejectWithValue("transient");
      }

      return null;
    }
  }
);

export const login = createAsyncThunk(
  "auth/login",
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const authResp = await apiService.login(email, password);
      apiService.clearUserCache();
      let currentUser = (authResp?.user as User) || (await apiService.getCurrentUser());
      currentUser = await syncPersistedRole(currentUser);
      return currentUser;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Login failed";
      return rejectWithValue(errorMessage);
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (
    userData: {
      email: string;
      password?: string;
      role?: "freelancer" | "client";
      roles?: string[];
      firstName?: string;
      lastName?: string;
      dateOfBirth?: string;
      gender?: string;
      country?: string;
      city?: string;
      telegram?: {
        id: number;
        username?: string;
        firstName?: string;
        lastName?: string;
        photoUrl?: string;
      };
    },
    { rejectWithValue }
  ) => {
    try {
      const authResp = await apiService.register(userData);
      const currentUser = (authResp?.user as User) || (await apiService.getCurrentUser());
      // Only persist role if one was provided during registration
      if (userData.role) {
        persistActiveRole(userData.role);
      }
      return currentUser;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Registration failed";
      return rejectWithValue(errorMessage);
    }
  }
);

export const selectRole = createAsyncThunk(
  "auth/selectRole",
  async (role: "freelancer" | "client" | "admin", { rejectWithValue }) => {
    try {
      const response = await apiService.selectRole(role);
      let currentUser = await apiService.getCurrentUser();
      persistActiveRole(role);
      return currentUser;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to set role";
      return rejectWithValue(errorMessage);
    }
  }
);

export const switchRole = createAsyncThunk(
  "auth/switchRole",
  async (role: "freelancer" | "client", { rejectWithValue }) => {
    try {
      const updatedUser = await apiService.switchRole(role);
      persistActiveRole(role);
      return updatedUser;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to switch role";
      return rejectWithValue(errorMessage);
    }
  }
);

export const addRole = createAsyncThunk(
  "auth/addRole",
  async (role: "freelancer" | "client", { rejectWithValue }) => {
    try {
      const updatedUser = await apiService.addRole(role);
      return updatedUser;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to add role";
      return rejectWithValue(errorMessage);
    }
  }
);

export const refreshUser = createAsyncThunk(
  "auth/refreshUser",
  async (_, { rejectWithValue }) => {
    try {
      if (apiService.isAuthenticated()) {
        apiService.clearUserCache(); // Clear cache to get fresh user
        let currentUser = await apiService.getCurrentUser();
        currentUser = await syncPersistedRole(currentUser);
        return currentUser;
      }
      return null;
    } catch (error: any) {
      const errorMessage = error?.response?.data?.message || error?.message || "Failed to refresh user";
      return rejectWithValue(errorMessage);
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      apiService.logout();
      clearPersistedActiveRole();
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.loading = false;
      if (action.payload?.currentRole) {
        persistActiveRole(action.payload.currentRole as ActiveRole);
      } else if (action.payload?.roles?.includes("admin")) {
        persistActiveRole("admin");
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Check Auth — silent, never sets loading to avoid full-app re-renders
      .addCase(checkAuth.pending, (state) => {
        // intentionally left blank — no loading flash
      })
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
        state.loading = false;
        state.authInitialized = true;
        if (action.payload?.currentRole) {
          persistActiveRole(action.payload.currentRole as ActiveRole);
        } else if (action.payload?.roles?.includes("admin")) {
          persistActiveRole("admin");
        }
      })
      .addCase(checkAuth.rejected, (state, action) => {
        if (action.payload !== "transient" || !apiService.isAuthenticated()) {
          state.user = null;
          state.isAuthenticated = false;
        }
        state.loading = false;
        state.authInitialized = true;
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
        if (action.payload?.currentRole) {
          persistActiveRole(action.payload.currentRole as ActiveRole);
        } else if (action.payload?.roles?.includes("admin")) {
          persistActiveRole("admin");
        }
      })
      .addCase(login.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
      })
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true;
      })
      .addCase(register.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(register.rejected, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
      })
      // Switch Role
      .addCase(switchRole.pending, (state) => {
        state.loading = true;
      })
      .addCase(switchRole.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
        if (action.payload?.currentRole) {
          persistActiveRole(action.payload.currentRole as ActiveRole);
        }
      })
      .addCase(switchRole.rejected, (state) => {
        state.loading = false;
      })
      // Add Role
      .addCase(addRole.pending, (state) => {
        state.loading = true;
      })
      .addCase(addRole.fulfilled, (state, action) => {
        state.user = action.payload;
        state.loading = false;
      })
      .addCase(addRole.rejected, (state) => {
        state.loading = false;
      })
      // Select Role
      .addCase(selectRole.pending, (state) => {
        state.loading = true;
      })
      .addCase(selectRole.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.loading = false;
      })
      .addCase(selectRole.rejected, (state) => {
        state.loading = false;
      })
      // Refresh User
      .addCase(refreshUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(refreshUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
        state.loading = false;
        if (action.payload?.currentRole) {
          persistActiveRole(action.payload.currentRole as ActiveRole);
        }
      })
      .addCase(refreshUser.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { logout, setLoading, setUser } = authSlice.actions;
export default authSlice.reducer;