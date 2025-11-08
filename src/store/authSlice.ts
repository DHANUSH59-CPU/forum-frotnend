import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import axiosClient from "@/utils/axios";

// 🧩 Types
export interface User {
  _id?: string;
  name: string;
  email: string;
}

export interface AuthState {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
}

// Input types for actions
export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

// 🧠 Initial state
const initialState: AuthState = {
  user: null,
  loading: true, // Start with loading true to prevent redirects before auth check
  isAuthenticated: false,
  error: null,
};

// ✅ Register user
export const registerUser = createAsyncThunk<
  User,
  RegisterData,
  { rejectValue: string }
>("auth/register", async (userData, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post("/api/auth/register", userData);
    return response.data as User;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Something went wrong"
    );
  }
});

// ✅ Login user
export const loginUser = createAsyncThunk<
  User,
  LoginData,
  { rejectValue: string }
>("auth/login", async (credentials, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post("/api/auth/login", credentials);
    return response.data as User;
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Something went wrong"
    );
  }
});

// ✅ Authenticate user (check if user is logged in)
export const authenticateUser = createAsyncThunk<
  User,
  void,
  { rejectValue: string }
>("auth/check", async (_, { rejectWithValue }) => {
  try {
    // Try to get current user - if endpoint doesn't exist, this will fail gracefully
    const response = await axiosClient.get("/api/auth/me");
    // Backend returns user object directly
    const userData = response.data;
    if (!userData || !userData._id) {
      return rejectWithValue("Invalid user data");
    }
    return userData as User;
  } catch (error: any) {
    // If endpoint doesn't exist (404) or user is not authenticated (401), return error
    // This is expected behavior - user is simply not authenticated
    console.log("Auth check failed:", error.response?.status, error.response?.data);
    return rejectWithValue(
      error.response?.data?.message || "Not authenticated"
    );
  }
});

// ✅ Logout user
export const logoutUser = createAsyncThunk<void, void, { rejectValue: string }>(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosClient.post("/api/auth/logout");
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Something went wrong"
      );
    }
  }
);

// 🧩 Slice
const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    updateUserProfile: (
      state,
      action: PayloadAction<{ name: string; email: string }>
    ) => {
      if (state.user) {
        state.user.name = action.payload.name;
        state.user.email = action.payload.email;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
        state.user = null;
        state.isAuthenticated = false;
      })

      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
        state.user = null;
        state.isAuthenticated = false;
      })

      // Authenticate
      .addCase(authenticateUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(authenticateUser.fulfilled, (state, action) => {
        state.loading = false;
        // Ensure we have a valid user object
        if (action.payload && action.payload._id) {
          state.isAuthenticated = true;
          state.user = action.payload;
        } else {
          state.isAuthenticated = false;
          state.user = null;
        }
        state.error = null; // Clear any previous errors
      })
      .addCase(authenticateUser.rejected, (state) => {
        // Don't set error for auth check - it's expected if user is not logged in
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null; // Don't show error for failed auth check
      })

      // Logout
      .addCase(logoutUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state) => {
        // Always clear user state even if backend logout fails
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null; // Don't show error for logout failure
      });
  },
});

export const { updateUserProfile } = authSlice.actions;
export default authSlice.reducer;
