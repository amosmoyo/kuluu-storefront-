# Shop Page — API Requirements
**Page:** `/shop` → `ShopGridStandard.js`  
**Base URL:** `GET /api/public/store/{slug}/...`  
**Envelope:** All responses must return `{ "success": true, "data": { ... } }`

---

## 1. Load Products

**Triggered:** On page load and on every filter/sort/search/page change.

```
GET /api/public/store/{slug}/products
```

### Query Parameters

| Parameter  | Type    | Description                                              |
|------------|---------|----------------------------------------------------------|
| `page`     | integer | Page number. Default: `1`                                |
| `pageSize` | integer | Items per page. Default: `15`                            |
| `search`   | string  | Search by product name / description                     |
| `category` | string  | Filter by category. e.g. `Dresses`                       |
| `color`    | string  | Filter by variant color. e.g. `Red`                      |
| `size`     | string  | Filter by variant size. e.g. `M`                         |
| `tag`      | string  | Filter by tag. e.g. `summer`                             |
| `sort`     | string  | `newest` · `priceHighToLow` · `priceLowToHigh`           |

### Response

```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "cb367172-d165-44c1-adcc-04368f63bea8",
        "name": "Floral Maxi Dress",
        "slug": "floral-maxi-dress",
        "description": "A full-length floral dress.",
        "price": 3000,
        "discountPrice": 300,
        "isFeatured": true,
        "inStock": true,
        "category": "Dresses",
        "images": [
          "https://cdn.kuluu.com/sellers/eunike/dress-1.jpg",
          "https://cdn.kuluu.com/sellers/eunike/dress-1-hover.jpg"
        ],
        "variants": [
          { "id": "...", "size": "S", "color": "Orange", "quantity": 5 },
          { "id": "...", "size": "M", "color": "Orange", "quantity": 3 },
          { "id": "...", "size": "S", "color": "Black",  "quantity": 4 }
        ]
      }
    ],
    "total": 25,
    "page": 1,
    "pageSize": 15,
    "totalPages": 2
  }
}
```

### Field Notes

| Field           | Notes                                                                                  |
|-----------------|----------------------------------------------------------------------------------------|
| `price`         | Original price in KES                                                                  |
| `discountPrice` | Amount knocked OFF the price in KES (not the sale price). `salePrice = price - discountPrice` |
| `isFeatured`    | Shows "New" badge on product card                                                      |
| `inStock`       | When `false`, card shows "Out of Stock"                                                |
| `images`        | At least 1 URL required. Second URL used as hover image                                |
| `variants`      | Flat list — frontend groups by color automatically                                     |

---

## 2. Load Sidebar Filters

**Triggered:** Once on page load — populates the Categories, Colors, Sizes, and Tags filter lists.

```
GET /api/public/store/{slug}/products/filters
```

No query parameters.

### Response

```json
{
  "success": true,
  "data": {
    "categories": ["Dresses", "Heels", "Women", "Accessories"],
    "colors":     ["Black", "Blue", "Orange", "Pink", "Red"],
    "sizes":      ["XS", "S", "M", "L", "XL", "XXL"],
    "tags":       ["formal", "floral", "summer", "casual"]
  }
}
```

> `tags` can return `[]` if not yet implemented — the frontend handles empty arrays gracefully.

---

## Summary

| # | Endpoint                                  | When called                        | Status   |
|---|-------------------------------------------|------------------------------------|----------|
| 1 | `GET /store/{slug}/products`              | Page load + every filter/sort/page | Extends existing |
| 2 | `GET /store/{slug}/products/filters`      | Once on page load                  | New      |

All endpoints are **public** — no `Authorization` header required.
