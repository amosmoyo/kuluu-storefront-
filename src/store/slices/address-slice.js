import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API = process.env.REACT_APP_API_BASE;
const base = (slug) => `${API}/public/store/${slug}/customer/addresses`;

const sortByDefault = (arr) =>
  [...arr].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));

// ─── Thunks ──────────────────────────────────────────────────────────────────

export const fetchAddresses = createAsyncThunk(
  'address/fetchAll',
  async ({ storeSlug }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(base(storeSlug), {
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Failed to load addresses.');
  }
);

export const addAddress = createAsyncThunk(
  'address/add',
  async ({ storeSlug, ...body }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(base(storeSlug), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Failed to add address.');
  }
);

export const updateAddress = createAsyncThunk(
  'address/update',
  async ({ storeSlug, addressId, ...body }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(`${base(storeSlug)}/${addressId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (json.success) return json.data;
    return rejectWithValue(json.message || 'Failed to update address.');
  }
);

export const deleteAddress = createAsyncThunk(
  'address/delete',
  async ({ storeSlug, addressId }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(`${base(storeSlug)}/${addressId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) return addressId;
    return rejectWithValue(json.message || 'Failed to delete address.');
  }
);

export const setDefaultAddress = createAsyncThunk(
  'address/setDefault',
  async ({ storeSlug, addressId }, { getState, rejectWithValue }) => {
    const token = getState().auth.token;
    const res = await fetch(`${base(storeSlug)}/${addressId}/set-default`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    const json = await res.json();
    if (json.success) return addressId;
    return rejectWithValue(json.message || 'Failed to set default address.');
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const addressSlice = createSlice({
  name: 'address',
  initialState: {
    addresses: [],
    selectedAddressId: null,
    loading: false,
    error: null,
  },
  reducers: {
    selectAddress(state, action) {
      state.selectedAddressId = action.payload; // uuid or 'new'
    },
    clearAddresses(state) {
      state.addresses = [];
      state.selectedAddressId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch all
      .addCase(fetchAddresses.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(fetchAddresses.fulfilled, (s, a) => {
        s.loading = false;
        s.addresses = a.payload;
        if (a.payload.length > 0) {
          const def = a.payload.find(x => x.isDefault) || a.payload[0];
          if (!s.selectedAddressId) s.selectedAddressId = def.id;
        } else {
          s.selectedAddressId = "new"; // no addresses → show the form
        }
      })
      .addCase(fetchAddresses.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // Add
      .addCase(addAddress.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(addAddress.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload?.isDefault) {
          s.addresses = s.addresses.map(addr => ({ ...addr, isDefault: false }));
        }
        s.addresses = sortByDefault([...s.addresses, a.payload]);
        if (a.payload?.isDefault) s.selectedAddressId = a.payload.id;
      })
      .addCase(addAddress.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // Update
      .addCase(updateAddress.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(updateAddress.fulfilled, (s, a) => {
        s.loading = false;
        if (a.payload?.isDefault) {
          s.addresses = s.addresses.map(addr => ({ ...addr, isDefault: false }));
        }
        s.addresses = sortByDefault(
          s.addresses.map(addr => (addr.id === a.payload.id ? a.payload : addr))
        );
      })
      .addCase(updateAddress.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // Delete
      .addCase(deleteAddress.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(deleteAddress.fulfilled, (s, a) => {
        s.loading = false;
        s.addresses = s.addresses.filter(addr => addr.id !== a.payload);
        if (s.selectedAddressId === a.payload) {
          const next = s.addresses.find(x => x.isDefault) || s.addresses[0];
          s.selectedAddressId = next?.id || null;
        }
      })
      .addCase(deleteAddress.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      // Set default
      .addCase(setDefaultAddress.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(setDefaultAddress.fulfilled, (s, a) => {
        s.loading = false;
        s.addresses = sortByDefault(
          s.addresses.map(addr => ({ ...addr, isDefault: addr.id === a.payload }))
        );
        s.selectedAddressId = a.payload;
      })
      .addCase(setDefaultAddress.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export const { selectAddress, clearAddresses } = addressSlice.actions;
export default addressSlice.reducer;
