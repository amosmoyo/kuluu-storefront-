const { createSlice, createAsyncThunk } = require('@reduxjs/toolkit');

const API = process.env.REACT_APP_API_BASE;

// ─── Normalization ────────────────────────────────────────────────────────────

const groupVariantsByColor = (variants = []) => {
  const byColor = {};
  variants.forEach(v => {
    const key = (v.color || '').toLowerCase();
    if (!byColor[key]) byColor[key] = { color: v.color, image: null, size: [] };
    byColor[key].size.push({ name: v.size, stock: v.quantity ?? 0 });
  });
  return Object.values(byColor);
};

// Maps backend product shape → frontend shape expected by ProductGridSingle / getProducts
const normalizeProduct = (p) => {
  // discountPrice = KES amount taken off the original price
  const hasDiscount = p.discountPrice != null && p.discountPrice > 0 && p.discountPrice < p.price;
  const discount = hasDiscount
    ? Math.round((p.discountPrice / p.price) * 100)
    : 0;

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    price: p.price,
    discount,
    new: p.isFeatured ?? false,
    rating: p.rating ?? 0,
    saleCount: p.saleCount ?? 0,
    category: Array.isArray(p.category) ? p.category : [p.category].filter(Boolean),
    tag: Array.isArray(p.tag) ? p.tag : [],
    image: Array.isArray(p.images) ? p.images : [],
    stock: p.inStock ? 99 : 0,
    variation: groupVariantsByColor(p.variants),
  };
};

// ─── Shared fetch helper ──────────────────────────────────────────────────────

const fetchProductsPage = async (storeSlug, extraParams = {}) => {
  const params = new URLSearchParams({ pageSize: 10, page: 1, ...extraParams });
  const url = `${API}/public/store/${storeSlug}/products?${params}`;
  console.log('[products] GET', url);
  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text();
    console.error('[products] error:', text);
    throw new Error(`HTTP ${res.status}`);
  }
  const json = await res.json();
  console.log('[products] response:', json);
  if (json.status === '000' || json.success === true) {
    const rows = json.data?.data ?? json.data ?? [];
    return Array.isArray(rows) ? rows.map(normalizeProduct) : [];
  }
  throw new Error(json.message || 'Failed to fetch products');
};

// ─── Homepage tab thunks ──────────────────────────────────────────────────────

export const fetchNewArrivals = createAsyncThunk(
  'product/fetchNewArrivals',
  ({ storeSlug }) => fetchProductsPage(storeSlug, { sort: 'newest' })
);

export const fetchBestSellers = createAsyncThunk(
  'product/fetchBestSellers',
  ({ storeSlug }) => fetchProductsPage(storeSlug, { featured: true })
);

export const fetchSaleItems = createAsyncThunk(
  'product/fetchSaleItems',
  ({ storeSlug }) => fetchProductsPage(storeSlug, { onSale: true })
);

// ─── Shop page thunk (keeps category/sort/search/page support) ────────────────

export const fetchProducts = createAsyncThunk(
  'product/fetchProducts',
  async ({ storeSlug, page = 1, pageSize = 20, category, sort, featured, search } = {}) => {
    const params = new URLSearchParams({ page, pageSize });
    if (category) params.set('category', category);
    if (sort)     params.set('sort', sort);
    if (featured) params.set('featured', true);
    if (search)   params.set('search', search);

    const url = `${API}/public/store/${storeSlug}/products?${params}`;
    console.log('[products/shop] GET', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.status === '000' || json.success === true) {
      const payload = json.data;
      const rows = payload?.data ?? payload ?? [];
      return {
        data: Array.isArray(rows) ? rows.map(normalizeProduct) : [],
        total: payload?.total ?? 0,
        totalPages: payload?.totalPages ?? 1,
        page: payload?.page ?? 1,
      };
    }
    throw new Error(json.message || 'Failed to fetch products');
  }
);

export const fetchProductById = createAsyncThunk(
  'product/fetchProductById',
  async ({ storeSlug, productId }) => {
    const res = await fetch(`${API}/public/store/${storeSlug}/products/${productId}`);
    const json = await res.json();
    if (json.status === '000' || json.success === true) return normalizeProduct(json.data);
    throw new Error(json.message || 'Product not found');
  }
);

export const fetchStoreFilters = createAsyncThunk(
  'product/fetchStoreFilters',
  async (storeSlug) => {
    const url = `${API}/public/store/${storeSlug}/products/filters`;
    console.log('[products/filters] GET', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.status === '000' || json.success === true) return json.data;
    throw new Error(json.message || 'Failed to fetch filters');
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const productSlice = createSlice({
  name: 'product',
  initialState: {
    // Shop page
    products: [],
    selectedProduct: null,
    total: 0,
    totalPages: 1,
    currentPage: 1,
    loading: false,
    error: null,
    // Homepage tabs
    newArrivals: [],
    bestSellers: [],
    saleItems: [],
    tabLoading: false,
    // Sidebar filters (from /products/filters endpoint)
    storeFilters: { categories: [], colors: [], sizes: [], tags: [] },
    filtersLoading: false,
  },
  reducers: {
    setProducts(state, action) {
      state.products = action.payload;
    },
    clearSelectedProduct(state) {
      state.selectedProduct = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Shop page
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
      })
      // Homepage tabs
      .addCase(fetchNewArrivals.pending,  (state) => { state.tabLoading = true; })
      .addCase(fetchBestSellers.pending,  (state) => { state.tabLoading = true; })
      .addCase(fetchSaleItems.pending,    (state) => { state.tabLoading = true; })
      .addCase(fetchNewArrivals.fulfilled,  (state, action) => { state.tabLoading = false; state.newArrivals  = action.payload; })
      .addCase(fetchBestSellers.fulfilled,  (state, action) => { state.tabLoading = false; state.bestSellers  = action.payload; })
      .addCase(fetchSaleItems.fulfilled,    (state, action) => { state.tabLoading = false; state.saleItems    = action.payload; })
      .addCase(fetchNewArrivals.rejected,   (state) => { state.tabLoading = false; })
      .addCase(fetchBestSellers.rejected,   (state) => { state.tabLoading = false; })
      .addCase(fetchSaleItems.rejected,     (state) => { state.tabLoading = false; })
      // Sidebar filters
      .addCase(fetchStoreFilters.pending, (state) => { state.filtersLoading = true; })
      .addCase(fetchStoreFilters.fulfilled, (state, action) => {
        state.filtersLoading = false;
        state.storeFilters = {
          categories: action.payload.categories ?? [],
          colors:     action.payload.colors     ?? [],
          sizes:      action.payload.sizes      ?? [],
          tags:       action.payload.tags       ?? [],
        };
      })
      .addCase(fetchStoreFilters.rejected, (state) => { state.filtersLoading = false; });
  },
});

export const { setProducts, clearSelectedProduct } = productSlice.actions;
export default productSlice.reducer;
