const { createSlice, createAsyncThunk } = require('@reduxjs/toolkit');

const API = process.env.REACT_APP_API_BASE;

// ─── Async thunks ────────────────────────────────────────────────────────────

export const fetchProducts = createAsyncThunk(
  'product/fetchProducts',
  async ({ storeSlug, page = 1, pageSize = 20, category, sort, featured, search } = {}) => {
    const params = new URLSearchParams({ page, pageSize });
    if (category) params.set('category', category);
    if (sort)     params.set('sort', sort);
    if (featured) params.set('featured', true);
    if (search)   params.set('search', search);

    const res = await fetch(`${API}/public/store/${storeSlug}/products?${params}`);
    const json = await res.json();
    // Unwrap status:"000"/"091" envelope
    if (json.status === '000') return json.data;
    throw new Error(json.message || 'Failed to fetch products');
  }
);

export const fetchProductById = createAsyncThunk(
  'product/fetchProductById',
  async ({ storeSlug, productId }) => {
    const res = await fetch(`${API}/public/store/${storeSlug}/products/${productId}`);
    const json = await res.json();
    if (json.status === '000') return json.data;
    throw new Error(json.message || 'Product not found');
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [],
    selectedProduct: null,
    total: 0,
    totalPages: 1,
    currentPage: 1,
    loading: false,
    error: null,
  },
  reducers: {
    // Kept intact — index.js still uses this for static JSON during dev
    setProducts(state, action) {
      state.products = action.payload;
    },
    clearSelectedProduct(state) {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products    = action.payload.data;
        state.total       = action.payload.total;
        state.totalPages  = action.payload.totalPages;
        state.currentPage = action.payload.page;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProduct = action.payload;
      });
  },
});

export const { setProducts, clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
