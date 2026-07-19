import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API = process.env.REACT_APP_API_BASE;
const base = (slug) => `${API}/public/store/${slug}/customer`;

// ─── Thunks ──────────────────────────────────────────────────────────────────

export const registerCustomer = createAsyncThunk(
  'auth/register',
  async ({ storeSlug, email, password, confirmPassword, acceptTerms }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, confirmPassword, acceptTerms }),
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Registration failed.');
  }
);

export const verifyOtp = createAsyncThunk(
  'auth/verifyOtp',
  async ({ storeSlug, email, otp }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp }),
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Verification failed.');
  }
);

export const resendOtp = createAsyncThunk(
  'auth/resendOtp',
  async ({ storeSlug, email }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/resend-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (json.success) return json.message;
    return rejectWithValue(json.message || 'Failed to resend OTP.');
  }
);

export const loginCustomer = createAsyncThunk(
  'auth/login',
  async ({ storeSlug, email, password }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Login failed.');
  }
);

export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async ({ storeSlug }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(`${base(storeSlug)}/profile`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Failed to load profile.');
  }
);

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ storeSlug, firstName, lastName, phone }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(`${base(storeSlug)}/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ firstName, lastName, phone }),
    });
    const json = await res.json();
    if (json.success) return { firstName, lastName, phone };
    return rejectWithValue(json.message || 'Update failed.');
  }
);

export const forgotPassword = createAsyncThunk(
  'auth/forgotPassword',
  async ({ storeSlug, email }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const json = await res.json();
    if (json.success) return json.message;
    return rejectWithValue(json.message || 'Request failed.');
  }
);

export const resetPassword = createAsyncThunk(
  'auth/resetPassword',
  async ({ storeSlug, token, newPassword }, { rejectWithValue }) => {
    const res = await fetch(`${base(storeSlug)}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword }),
    });
    const json = await res.json();
    if (json.success) return json.message;
    return rejectWithValue(json.message || 'Reset failed.');
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    token: null,
    expiration: null,
    user: null,
    isProfileComplete: true,
    loading: false,
    error: null,
  },
  reducers: {
    logout(state) {
      state.token = null;
      state.expiration = null;
      state.user = null;
      state.isProfileComplete = true;
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(registerCustomer.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(registerCustomer.fulfilled, (s) => { s.loading = false; })
      .addCase(registerCustomer.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // Verify OTP → issues token immediately
      .addCase(verifyOtp.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(verifyOtp.fulfilled, (s, a) => {
        s.loading = false;
        s.token      = a.payload.token;
        s.expiration = a.payload.expiration;
        s.user       = { firstName: a.payload.firstName, lastName: a.payload.lastName, email: a.payload.email };
        s.isProfileComplete = a.payload.isProfileComplete ?? false;
      })
      .addCase(verifyOtp.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      // Login — Path A stores token; Path B (otpVerified:false) stores nothing
      .addCase(loginCustomer.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(loginCustomer.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload?.otpVerified) {
          s.token      = a.payload.token;
          s.expiration = a.payload.expiration;
          s.user       = { firstName: a.payload.firstName, lastName: a.payload.lastName, email: a.payload.email };
          s.isProfileComplete = a.payload.isProfileComplete ?? true;
        }
        // Path B: component detects otpVerified:false and redirects to OTP screen
      })
      .addCase(loginCustomer.rejected, (s, a) => { s.loading = false; s.error = a.payload; })

      // Fetch profile
      .addCase(fetchProfile.fulfilled, (s, a) => { s.user = a.payload; })

      // Update profile
      .addCase(updateProfile.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(updateProfile.fulfilled, (s, a) => {
        s.loading = false;
        s.isProfileComplete = true;
        if (s.user) {
          s.user.firstName = a.payload.firstName;
          s.user.lastName  = a.payload.lastName;
          s.user.phone     = a.payload.phone;
        }
      })
      .addCase(updateProfile.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { logout, clearAuthError } = authSlice.actions;

export const selectIsLoggedIn = (state) => {
  if (!state.auth.token || !state.auth.expiration) return false;
  return new Date(state.auth.expiration) > new Date();
};

export const selectIsProfileComplete = (state) => state.auth.isProfileComplete;

export default authSlice.reducer;
