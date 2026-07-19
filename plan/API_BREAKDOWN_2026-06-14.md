# Kuluu Storefront — API Breakdown by Actor & Operations
**Date:** 2026-06-14

---

## Who Uses What

```
SELLER   — configures the store (works in seller dashboard)
CUSTOMER — visits and shops (works in the storefront)
BOTH     — seller writes it, customer reads it
```

| # | API Group | Actor | Notes |
|---|---|---|---|
| 1 | Store Config | **BOTH** | Seller sets it up, customer reads it on every page load |
| 2 | Products | **BOTH** | Seller manages inventory, customer browses and buys |
| 3 | Categories | **BOTH** | Seller/Admin creates them, customer filters by them |
| 4 | Blog | **BOTH** | Seller publishes posts, customer reads and comments |
| 5 | Cart | **CUSTOMER** | Purely a customer shopping tool |
| 6 | Auth | **CUSTOMER** | Storefront customer accounts only — seller has separate auth |
| 7 | Orders + M-Pesa | **BOTH** | Customer places & pays, seller fulfills |
| 8 | Wishlist | **CUSTOMER** | Purely a customer personal list |

**Purely Customer:** Cart, Auth, Wishlist  
**Purely Seller (writes via seller dashboard, not storefront):** Store Config (write side), Products (write side), Categories (write side), Blog (write side)  
**Shared at runtime:** Orders — customer creates, seller manages fulfillment

---

## 1. Store Config

**Actor:** Seller writes · Customer reads

### DB Objects
```
Stores
  - Id, SellerId, Slug, StoreName, IsPublished, CreatedAt, UpdatedAt

StoreConfig
  - Id, StoreId, Theme, PrimaryColor, SecondaryColor,
    FontHeading, FontBody, IsPublished, DraftConfig (JSON)

HeroSlides
  - Id, StoreId, ImageUrl, Title, Subtitle,
    ButtonText, ButtonLink, SortOrder

FeatureIcons
  - Id, StoreId, Icon, Title, Subtitle, SortOrder

Testimonials
  - Id, StoreId, Name, Role, Avatar, Rating, Comment

BrandLogos
  - Id, StoreId, Name, ImageUrl, Url

StoreContact
  - Id, StoreId, Email, Phone, Address, Lat, Lng

StoreSocial
  - Id, StoreId, Instagram, Facebook, Twitter, TikTok

StoreNewsletter
  - Id, StoreId, Enabled, Title, Subtitle, MailchimpUrl

StoreCountdown
  - Id, StoreId, Enabled, TargetDate, Title, ProductId

StoreFooter
  - Id, StoreId, CopyrightText, Links (JSON)
```

### Operations Required
| Operation | Who | Where |
|---|---|---|
| CREATE Store + Config | Seller (on signup) | Seller Dashboard |
| UPDATE Config, Colors, Fonts, Hero | Seller | Seller Dashboard |
| UPDATE HeroSlides (add/edit/remove/reorder) | Seller | Seller Dashboard |
| UPDATE FeatureIcons, Testimonials, BrandLogos | Seller | Seller Dashboard |
| READ full config by slug | Customer | Storefront (every page load) |
| READ draft config (preview) | Seller | Storefront `?preview=true` |
| PUBLISH / UNPUBLISH store | Seller | Seller Dashboard |

### API Calls Involved
```
Storefront calls:
  GET /api/store/{slug}/config           ← single call, returns everything

Seller dashboard calls (separate):
  PUT /api/seller/store/config
  PUT /api/seller/store/hero-slides
  POST /api/seller/store/preview
  POST /api/seller/store/publish
```

---

## 2. Products

**Actor:** Seller writes · Customer reads

### DB Objects
```
Products
  - Id, StoreId, SKU, Name, Slug, ShortDescription, Description,
    Price, Discount, Stock, IsNew, IsSale, IsAffiliate, AffiliateLink,
    IsPublished, CreatedAt, UpdatedAt

ProductImages
  - Id, ProductId, Url, IsThumbnail, SortOrder

Categories
  - Id, StoreId, Name, Slug, ImageUrl, ParentId (for sub-categories)

ProductCategories
  - ProductId, CategoryId   (join table)

Tags
  - Id, Name, Slug

ProductTags
  - ProductId, TagId   (join table)

ProductVariations
  - Id, ProductId, Type  (e.g. "color", "size")

ProductVariationOptions
  - Id, VariationId, Value, Hex (for colors), PriceAdjustment, Stock

ProductReviews
  - Id, ProductId, CustomerId, Rating, Comment, CreatedAt
```

### Operations Required
| Operation | Who | Where |
|---|---|---|
| CREATE product with images, variations, tags | Seller | Seller Dashboard |
| UPDATE product details, pricing, stock | Seller | Seller Dashboard |
| DELETE product | Seller | Seller Dashboard |
| READ product list (filters, pagination, search, sort) | Customer | Shop page |
| READ single product + reviews + related | Customer | Product detail page |
| CREATE review | Customer (logged in) | Product detail page |

### API Calls Involved
```
Storefront calls:
  GET /api/store/{slug}/products                ← shop listing
  GET /api/store/{slug}/products/{id}           ← product detail
  GET /api/store/{slug}/products?category=X     ← filtered listing
  GET /api/store/{slug}/products?search=X       ← search
  POST /api/store/{slug}/products/{id}/reviews  ← submit review (auth)

  Internally, product list JOIN:
    Products + ProductImages + ProductVariations
    + Categories + Tags
```

---

## 3. Categories

**Actor:** Seller/Admin writes · Customer reads

### DB Objects
```
Categories
  - Id, StoreId, Name, Slug, ImageUrl, ParentId, SortOrder

ProductCategories
  - ProductId, CategoryId   (join table — shared with Products)
```

### Operations Required
| Operation | Who | Where |
|---|---|---|
| CREATE category | Seller | Seller Dashboard |
| UPDATE category name, image, order | Seller | Seller Dashboard |
| DELETE category | Seller | Seller Dashboard |
| READ all categories + product count | Customer | Shop page / category slider |

### API Calls Involved
```
Storefront calls:
  GET /api/store/{slug}/categories

  Internally JOINs:
    Categories + COUNT(ProductCategories)
```

---

## 4. Blog

**Actor:** Seller writes · Customer reads and comments

### DB Objects
```
BlogPosts
  - Id, StoreId, Title, Slug, Excerpt, Body (HTML),
    ThumbnailUrl, AuthorId, IsPublished, PublishedAt, CreatedAt

Authors
  - Id, StoreId, Name, AvatarUrl
    (usually the seller themselves or a staff member)

BlogPostTags
  - PostId, TagId   (reuses Tags table from Products)

BlogComments
  - Id, PostId, CustomerId (nullable), GuestName,
    Comment, IsApproved, CreatedAt
```

### Operations Required
| Operation | Who | Where |
|---|---|---|
| CREATE / UPDATE / DELETE blog post | Seller | Seller Dashboard |
| PUBLISH / UNPUBLISH post | Seller | Seller Dashboard |
| READ post list (pagination, tags) | Customer | Blog page |
| READ single post + comments + related posts | Customer | Blog detail page |
| CREATE comment | Customer (guest or logged in) | Blog detail page |
| APPROVE / DELETE comment | Seller | Seller Dashboard |

### API Calls Involved
```
Storefront calls:
  GET /api/store/{slug}/blog            ← list
  GET /api/store/{slug}/blog/{id}       ← detail + comments + related
  POST /api/store/{slug}/blog/{id}/comments   ← submit comment

  Detail call internally JOINs:
    BlogPosts + Authors + BlogComments + Tags
    + related posts (same store, same tag)
```

---

## 5. Cart

**Actor:** Customer only

### DB Objects
```
Carts
  - Id (UUID), StoreId, CustomerId (nullable — null for guest),
    CreatedAt, UpdatedAt, ExpiresAt

CartItems
  - Id, CartId, ProductId, Quantity,
    SelectedColor, SelectedSize,
    UnitPrice (snapshot at time of add),
    FinalPrice (snapshot — avoids price drift)
```

> Prices are **snapshotted** when item is added to cart so a seller changing price mid-session does not silently change what the customer sees.

### Operations Required
| Operation | Who | When |
|---|---|---|
| CREATE cart (auto on first add) | Customer | First item added |
| ADD item to cart | Customer | Click "Add to Cart" |
| UPDATE item quantity | Customer | Cart page |
| REMOVE item | Customer | Cart page |
| CLEAR cart | System | After order is placed |
| MERGE guest cart into user cart | System | On login |
| READ cart with totals | Customer | Cart page / header badge |

### API Calls Involved
```
Storefront calls:
  GET    /api/store/{slug}/cart/{cartId}
  POST   /api/store/{slug}/cart/{cartId}/items
  PUT    /api/store/{slug}/cart/{cartId}/items/{cartItemId}
  DELETE /api/store/{slug}/cart/{cartId}/items/{cartItemId}
  DELETE /api/store/{slug}/cart/{cartId}
  POST   /api/store/{slug}/cart/merge          ← on login/register

  Cart GET internally JOINs:
    Carts + CartItems + Products (for name, image, current stock check)
```

### API Combinations
```
Add to cart flow:
  1. GET /api/store/{slug}/products/{id}         ← check stock + get price
  2. POST /api/store/{slug}/cart/{cartId}/items  ← add with price snapshot

Login flow (cart merge):
  1. POST /api/store/{slug}/auth/login           ← get store-scoped JWT
  2. POST /api/store/{slug}/cart/merge           ← merge guest cartId → user cart
```

---

## 6. Auth

**Actor:** Customer only (storefront accounts)  
**Auth flow:** Email + Password  
**Scope:** Customers are scoped to a single store — registering at Jane's Boutique does NOT create an account at any other Kuluu store. The `(Email, StoreId)` unique constraint enforces this at DB level. Every JWT carries `storeId` in its claims; middleware on every `/api/store/{slug}/...` route verifies the token's store matches the URL's store.

### DB Objects
```
Customers
  - Id, StoreId, FirstName, LastName, Email, Phone,
    PasswordHash, CreatedAt, UpdatedAt
  - UNIQUE (Email, StoreId)   ← same email can exist in different stores
  - UNIQUE (Phone, StoreId)   ← same phone can exist in different stores

CustomerAddresses
  - Id, CustomerId, Label, Line1, Line2,
    City, County, IsDefault
  (already store-scoped via CustomerId → Customers.StoreId)

RefreshTokens
  - Id, CustomerId, Token, ExpiresAt, RevokedAt
  (already store-scoped via CustomerId)
```

### JWT Claims
```json
{
  "sub": "usr-001",
  "storeId": "store-abc",
  "storeSlug": "jane-boutique",
  "email": "amina@email.com",
  "exp": 1718356800
}
```

### Operations Required
| Operation | When |
|---|---|
| CREATE account (register) | Customer signs up at a specific store |
| READ token + user (login) | Customer logs in at a specific store |
| READ current user profile | Any protected page load |
| UPDATE profile, phone, name | My Account page |
| CREATE / UPDATE / DELETE address | My Account page |
| REFRESH token | Silent background refresh |
| REVOKE token (logout) | Customer logs out |

### API Calls Involved
```
All auth endpoints are store-scoped:

  POST   /api/store/{slug}/auth/register
  POST   /api/store/{slug}/auth/login
  POST   /api/store/{slug}/auth/logout
  POST   /api/store/{slug}/auth/refresh
  GET    /api/store/{slug}/auth/me
  PUT    /api/store/{slug}/auth/me

  Address sub-routes:
  POST   /api/store/{slug}/auth/me/addresses
  PUT    /api/store/{slug}/auth/me/addresses/{id}
  DELETE /api/store/{slug}/auth/me/addresses/{id}
```

### API Combinations
```
Register flow:
  1. POST /api/store/{slug}/auth/register   ← creates store-scoped account
                                               returns JWT with storeId claim
  2. POST /api/store/{slug}/cart/merge      ← attach guest cart to new account

Login flow:
  1. POST /api/store/{slug}/auth/login      ← validates email+password for THIS store
                                               returns JWT with storeId claim
  2. POST /api/store/{slug}/cart/merge      ← merge guest cart into user cart

Checkout flow (guest):
  1. POST /api/store/{slug}/auth/login  OR skip   ← optional login
  2. POST /api/store/{slug}/orders                ← creates order (token optional)
```

---

## 7. Orders + M-Pesa

**Actor:** Customer places · Seller fulfills

### DB Objects
```
Orders
  - Id, StoreId, CustomerId (nullable for guest),
    Status, PaymentStatus, PaymentMethod,
    ShippingLine1, ShippingLine2, ShippingCity, ShippingCounty,
    GuestFirstName, GuestLastName, GuestEmail, GuestPhone,
    Notes, CreatedAt, UpdatedAt

OrderItems
  - Id, OrderId, ProductId, Name (snapshot), Thumbnail (snapshot),
    SelectedColor, SelectedSize, Quantity, UnitPrice, Subtotal

OrderStatusHistory
  - Id, OrderId, Status, Note, ChangedBy, ChangedAt

Payments
  - Id, OrderId, Method, Amount, Status,
    PaidAt, ReceiptNumber, CreatedAt

MpesaTransactions
  - Id, PaymentId, CheckoutRequestId, MerchantRequestId,
    PhoneNumber, ResultCode, ResultDescription,
    MpesaReceiptNumber, TransactionDate
```

> `Name` and `Thumbnail` on `OrderItems` are **snapshots** — if a seller later renames or deletes the product, the order history still shows what was bought.

### Operations Required
| Operation | Who | When |
|---|---|---|
| CREATE order from cart | Customer | Checkout submit |
| READ order detail | Customer + Seller | Order confirmation + seller dashboard |
| UPDATE order status (processing → shipped → delivered) | Seller | Seller Dashboard |
| CANCEL order | Seller or Customer | Before shipping |
| TRIGGER M-Pesa STK Push | System | After order created |
| RECEIVE M-Pesa callback (webhook) | System | Safaricom → API |
| POLL payment status | Storefront | After STK Push sent |
| LIST orders | Customer (own orders) + Seller (all store orders) | My Account + Seller Dashboard |

### API Calls Involved
```
Storefront calls:
  POST /api/store/{slug}/orders                           ← create order
  POST /api/store/{slug}/orders/{id}/pay/mpesa            ← trigger STK push
  GET  /api/store/{slug}/orders/{id}/pay/mpesa/status     ← poll until complete
  GET  /api/store/{slug}/orders/{id}                      ← order confirmation page

Safaricom Daraja (external — server-to-server):
  POST https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest
       ← API calls this to send STK Push

  POST /api/webhooks/mpesa/callback          ← Safaricom calls this back
       ← API updates Payments + MpesaTransactions + Order.PaymentStatus
```

### API Combinations
```
Full checkout flow:
  1. GET  /api/store/{slug}/cart/{cartId}                 ← review cart + totals
  2. POST /api/store/{slug}/orders                        ← creates order, empties cart
  3. POST /api/store/{slug}/orders/{id}/pay/mpesa         ← sends STK Push to phone
  4. GET  /api/store/{slug}/orders/{id}/pay/mpesa/status  ← poll every 3s (max 60s)
  5. On status = "completed":
     → redirect to /order-success/{orderId}
     → GET /api/store/{slug}/orders/{id}                  ← show receipt
```

---

## 8. Wishlist

**Actor:** Customer only (requires login)  
**Scope:** Wishlist is store-scoped. A customer's wishlist at Jane's Boutique is separate from any wishlist they may have at another store. StoreId is stored explicitly for clean queries and indexing, even though it's derivable via CustomerId → Customers.StoreId.

### DB Objects
```
Wishlists
  - Id, CustomerId, StoreId, CreatedAt
  (StoreId explicit for query performance + clarity)

WishlistItems
  - Id, WishlistId, ProductId, AddedAt
  (already store-scoped via WishlistId → Wishlists.StoreId)
```

### Operations Required
| Operation | When |
|---|---|
| READ wishlist + current product prices | Wishlist page |
| ADD product to wishlist | Product detail / shop listing |
| REMOVE product from wishlist | Wishlist page / product page |
| CHECK if product is already wishlisted | Product detail (to toggle heart icon) |

### API Calls Involved
```
All wishlist endpoints are store-scoped:

  GET    /api/store/{slug}/wishlist                      ← wishlist page (auth)
  POST   /api/store/{slug}/wishlist                      ← add item (auth)
  DELETE /api/store/{slug}/wishlist/{wishlistItemId}     ← remove item (auth)
  GET    /api/store/{slug}/wishlist/check?productId={id} ← toggle heart icon (auth)

  Wishlist GET internally JOINs:
    Wishlists + WishlistItems + Products + ProductImages
    (fetches current price at time of view — prices are NOT snapshotted on wishlist)
```

---

## Cross-API Dependency Map

```
Store Config ──────────────────────────── standalone read per slug
     │
     └─ Colors / theme ──────────────────► applied as CSS variables on load

Products ──────────────────────────────── standalone read per slug
     │
     ├─ referenced by ──────────────────► CartItems (price snapshot)
     ├─ referenced by ──────────────────► OrderItems (name + price snapshot)
     ├─ referenced by ──────────────────► WishlistItems (live price on view)
     └─ referenced by ──────────────────► StoreCountdown (featured product)

Categories ────────────────────────────── standalone read per slug
     └─ used by ────────────────────────► Products (filter)

Cart ──────────────────────────────────── scoped to slug + cartId (guest-safe)
     └─ consumed by ────────────────────► Orders (on checkout)

Auth ──────────────────────────────────── scoped to slug — JWT carries storeId
     │  email+password flow
     ├─ UNIQUE (Email, StoreId) ─────────► same email valid in multiple stores
     └─ triggers ───────────────────────► Cart merge on login/register

Orders ────────────────────────────────── needs Cart + Auth(optional) per slug
     └─ triggers ───────────────────────► M-Pesa STK Push (Safaricom Daraja)
          └─ Safaricom callback ─────────► updates Order + Payment status

Wishlist ──────────────────────────────── scoped to slug — requires Auth JWT
     └─ reads ──────────────────────────► Products (live price, not snapshotted)
```

---

## Summary Table

| API | Seller Ops | Customer Ops | Key DB Objects | Scoping | External Services |
|---|---|---|---|---|---|
| Store Config | C R U (dashboard) | R | Stores, StoreConfig, HeroSlides, etc. | by slug | CDN (images) |
| Products | C R U D (dashboard) | R + review | Products, Images, Variations, Reviews | by slug | CDN (images) |
| Categories | C R U D (dashboard) | R | Categories | by slug | — |
| Blog | C R U D (dashboard) | R + comment | BlogPosts, Comments | by slug | — |
| Cart | — | C R U D | Carts, CartItems | by slug + cartId | — |
| Auth | — | C R U | Customers (StoreId), Addresses, RefreshTokens | by slug — UNIQUE(Email, StoreId) — email+password | — |
| Orders | R + status updates | C R | Orders, OrderItems, Payments, MpesaTransactions | by slug | **Safaricom Daraja** |
| Wishlist | — | C R D | Wishlists (StoreId), WishlistItems | by slug — requires Auth JWT | — |
