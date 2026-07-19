# Storefront Changes — 2026-07-06

Summary of all frontend changes made to wire up the backend API, implement per-seller theming, and build the hero slider.

---

## 1. Store Resolution & Context

### `src/helpers/resolveStore.js`
- Exported `extractSlug()` so it can be used independently of the full resolve call
- Added console logging for debugging (`[resolveStore] GET`, `status`, `response`, `error body`)
- Added support for both API envelope formats:
  - `{ status: "000", data: {} }` — our agreed plan format
  - `{ success: true, data: {} }` — what the backend currently returns

### `src/context/StoreContext.js`
- Exposed `slug` (extracted synchronously from URL) alongside `storeConfig` in context
- If no slug found, sets `loading: false` immediately without making API call
- Added console logging when store config is received and colors are applied:
  - `[StoreContext] store config received: {...}`
  - `[StoreContext] applying colors → { primaryColor, secondaryColor }`

---

## 2. Per-Seller Theming (CSS Variables)

### Problem
SCSS compiled `$theme-color` and hardcoded `#000` values were static — the seller's `primaryColor` and `secondaryColor` from the API had no effect on the UI.

### Fix — Primary Color
Replaced all 192 plain uses of `$theme-color` across SCSS files with `var(--color-primary, #D4AF37)`.

Files updated:
`_about.scss`, `_banner.scss`, `_blog-details.scss`, `_blog.scss`, `_breadcrumb.scss`,
`_cart.scss`, `_checkout.scss`, `_common.scss`, `_compare.scss`, `_contact.scss`,
`_footer.scss`, `_header.scss`, `_login-register.scss`, `_my-account.scss`,
`_product-details.scss`, `_product.scss`, `_shop.scss`, `_sidebar.scss`,
`_slider.scss`, `_suscribe.scss`, `_timers.scss`

**One exception kept** — `darken($theme-color, 8%)` in `_slider.scss` (SCSS functions cannot process CSS variables at compile time).

### Fix — Secondary Color
Replaced hardcoded `#000` / `#000000` in semantic UI elements only (not decorative pseudo-elements):

| File | Element | Line |
|---|---|---|
| `_header.scss` | Cart/wishlist count badges (×6) | 62, 609, 800, 825, 900, 940 |
| `_product-details.scss` | "Add to Cart" button background | 540 |
| `_common.scss` | `.bg-black` utility class | 1686 |

Replaced with `var(--color-secondary, #1A1A1A)`.

### How it works end-to-end
```
resolveStore() → storeConfig.primaryColor / secondaryColor
      ↓
StoreContext.js → document.documentElement.style.setProperty(--color-primary, ...)
      ↓
SCSS var(--color-primary, #D4AF37) → applies seller's brand color across entire site
```

---

## 3. Hero Slider

### `src/wrappers/hero-slider/HeroSliderOne.js`
- Added `slides` prop — uses backend `storeConfig.heroSlides` when available, falls back to static `hero-slider-one.json`
- Built and later removed focal point simulator (research tool, not production)
- Final version: clean, simple — passes `data` to each `HeroSliderOneSingle`

### `src/components/hero-slider/HeroSliderOneSingle.js`
- Handles both backend and static data shapes:
  - Backend: `imageUrl`, `buttonLink`, `buttonText`
  - Static JSON: `image`, `url`
- Layout: **50/50 split** — text left (vertically centered), model image right (bottom-anchored)
- Background: `style={{ backgroundColor: 'var(--color-primary, #FFF8E7)' }}` — seller's brand color drives the slide background
- Image displayed with `object-fit: contain`, `object-position: bottom center` — full model visible head to toe

### `src/assets/scss/_slider.scss`
- Added `.hero-sim-img` class — constrains image height per breakpoint to match slider height, `object-fit: contain`
- Added `.hero-fullbleed` styles (full-bleed variant, kept for future use)

---

## 4. Product Data

### `src/pages/home/HomeFashion.js`
- Imports `useStore` and `useDispatch`
- Dispatches `fetchProducts({ storeSlug: slug })` on mount when slug is available
- Passes `storeConfig.heroSlides` to `HeroSliderOne`
- Uses `storeConfig.storeName` and `storeConfig.about` for SEO meta

### `src/store/slices/product-slice.js` (previous session)
- Added `fetchProducts` async thunk → `GET /api/public/store/{slug}/products?page&pageSize&...`
- Added `fetchProductById` async thunk → `GET /api/public/store/{slug}/products/{id}`
- Kept `setProducts` intact for static JSON fallback in dev

---

## 5. Minor Fixes

### `src/i18n.js`
- Added `load: "languageOnly"` — stops i18next trying to load `en-US` locale when only `en` folder exists
- Changed `debug: true` → `debug: false`

### `src/App.js`
- Added React Router v7 future flags to silence console warnings:
  ```jsx
  <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
  ```

---

## 6. Hero Slide Image — Recommendations for Backend & Dashboard

### Problem
Seller-uploaded product photos (portrait, solid background) don't look good in the hero slider — the background is visible and the image doesn't fill the slot properly.

### Backend (to implement)
| Task | Detail |
|---|---|
| **Background removal on upload** | Call remove.bg API when seller uploads a hero slide image. Save the transparent PNG, not the original |
| **Server-side size validation** | Reject uploads below 1200×800px |
| **Focal point storage** | Add `focalPointX INT` and `focalPointY INT` (0–100) columns to `HeroSlides` table |

### Seller Dashboard (to implement)
| Task | Detail |
|---|---|
| **Upload validation** | Show error if image < 1200×800px before upload starts |
| **Focal point picker** | After upload, show click-to-set focal point UI on the image. Store X/Y coordinates |
| **Slide management** | Add/remove/reorder slides, edit title, subtitle, button text, button link |

### Storefront (already ready)
- `HeroSliderOneSingle` reads `imageUrl` from API
- When backend serves transparent PNGs, model floats on brand color automatically
- Focal point: pass `focalPointX` and `focalPointY` in slide data, apply as `object-position: {x}% {y}%`

---

## 7. API Notes

### Resolve endpoint
```
GET /api/public/store/resolve?host={subdomain}.localhost
```
Currently returns `{ success: true, data: {...} }` — frontend handles both this and `{ status: "000" }`.

Store config shape expected:
```json
{
  "storeSlug": "eunike-fashion-house",
  "storeName": "Eunike Fashion House",
  "themeSlug": "elegant-fashion",
  "primaryColor": "#03bbd3",
  "secondaryColor": "#1A1A1A",
  "heroSlides": [
    {
      "title": "Summer Wear",
      "subtitle": "New Design",
      "imageUrl": "https://...",
      "buttonText": "Shop Now",
      "buttonLink": "/shop",
      "focalPointX": 50,
      "focalPointY": 20
    }
  ]
}
```

### Products endpoint (404 — not yet implemented)
```
GET /api/public/store/{slug}/products?page=1&pageSize=20
```
Expected response:
```json
{
  "status": "000",
  "data": {
    "data": [...products],
    "total": 100,
    "totalPages": 5,
    "page": 1
  }
}
```
