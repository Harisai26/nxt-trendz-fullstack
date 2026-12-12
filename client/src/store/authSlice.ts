import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { getErrorMessage, getFieldErrors } from '@/lib/api';
import { authService, type LoginInput, type RegisterInput } from '@/services/auth';
import type { Address, User } from '@/types';

export type AuthFailure = { message: string; errors: Record<string, string> };

type AuthState = {
  user: User | null;
  initialized: boolean;
};

const initialState: AuthState = { user: null, initialized: false };

const failure = (error: unknown): AuthFailure => ({
  message: getErrorMessage(error),
  errors: getFieldErrors(error),
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', async () => {
  try {
    return await authService.me();
  } catch {
    return null;
  }
});

export const loginUser = createAsyncThunk<User, LoginInput, { rejectValue: AuthFailure }>(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      return await authService.login(data);
    } catch (error) {
      return rejectWithValue(failure(error));
    }
  }
);

export const registerUser = createAsyncThunk<User, RegisterInput, { rejectValue: AuthFailure }>(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      return await authService.register(data);
    } catch (error) {
      return rejectWithValue(failure(error));
    }
  }
);

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await authService.logout().catch(() => undefined);
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    addressesUpdated(state, action: PayloadAction<Address[]>) {
      if (state.user) state.user.addresses = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { userUpdated, addressesUpdated } = authSlice.actions;
export default authSlice.reducer;
