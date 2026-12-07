# Ivanas digital store – API for the storefront (www.ivanas.store)

**Base URL: `https://api.ivanas.store`** (replaces `https://ivanascrapper.lootmarket.store`).
Browser calls from `https://www.ivanas.store` send cookies: use `fetch(url, { credentials: 'include' })`.
Money is in rupees. Errors are `{ "error": "message", ... }` with a 4xx/5xx status.

## What changed for the storefront

| Before (clothes) | Now (digital) |
|---|---|
| Size picker, quantity | **Remove.** Each product is bought once; `quantity`/`size` sent are ignored |
| Delivery address form | **Replace** with name + 10-digit mobile (Cashfree needs them) |
| Shipping line | Always `0` – hide it |
| Stock badges | Always in stock – hide them |
| Order page | **Add download buttons** (see Downloads) |

## Catalogue (public, no sign-in)

- `GET /api/v1/products?limit=20&offset=0&q=&category=&featured=true&sort=price_asc|price_desc|newest`
  → `{ data: [product], total, limit, offset }`
- `GET /api/v1/products/{id or slug}` → `{ data: product }` (adds `description`, `images[]`, `specifications{}`)
- `GET /api/v1/categories` → `{ data: [{ name, product_count }] }`

Product fields (same names as before where they existed): `id`, `slug`, `name`, `brand`, `short_description`,
`price`, `original_price`, `discount` ("60% off"), `currency`, `thumbnail`, `images[].url`, `category`, `tags`,
`featured`, `description` (plain text – keep line breaks with `white-space: pre-line`), `specifications`,
`download_limit` (per file, `null` = unlimited), `access_days` (`null` = forever),
`delivery: { file_count, formats: ["PDF","ZIP"], total_size_bytes }` – show "PDF + ZIP · 12 MB · 2 files".

## Sign-in (unchanged)

`POST /api/auth/otp/request { email }` → code emailed · `POST /api/auth/otp/verify { email, code }` → cookie set ·
`GET /api/auth/me` · `POST /api/auth/logout`

## Checkout

- `POST /api/checkout/quote { items: [{ product_id }], coupon_code? }` – works signed out.
  Signed in, a product the customer already owns comes back as `item_errors: [{ product_id, error: "you already own this…" }]`.
- `POST /api/checkout/coupon { items, coupon_code }` – the Apply button.
- `POST /api/checkout { items: [{ product_id }], customer: { name, phone }, coupon_code? }` (signed in)
  → `{ order, payment: { mode, payment_session_id } }` → open Cashfree exactly as now.
  (`address: { name, phone }` is still accepted.) Field errors: `field_errors: { name?, phone? }`.
- After paying, Cashfree returns to `https://www.ivanas.store/checkout/return?order={order_id}` (unchanged).

## Orders and downloads (signed in)

- `GET /api/orders` and `GET /api/orders/{order_id}` – each item now has `downloads` (null until paid):
  ```json
  { "available": true, "message": null, "access_expires_at": null, "download_limit_per_file": 5,
    "files": [{ "id": "f_…", "name": "Book.pdf", "format": "PDF", "size_bytes": 123456,
                "downloads_used": 1, "downloads_left": 4 }] }
  ```
  If `available` is false, show `message` (e.g. access ended / withdrawn).
- `GET /api/library` – everything the customer owns: `{ data: [{ order_id, product_id, name, image_url, purchased_at, downloads }] }`
  (good for an "My downloads" page).
- **Download button**: `POST /api/orders/{order_id}/downloads { file_id }` → `{ url, expires_in_seconds, downloads_left }`,
  then `window.location.href = url` (or open it). The link works **once** and for **5 minutes** – request a new one
  on every click; never store or show it. Errors (limit reached etc.) come back as `{ error }` with 403.

## Emails

When an order is paid the customer gets "Your order is ready to download" linking to
`https://www.ivanas.store/account/orders/{order_id}` – that page must show the download buttons.

---

## How the storefront uses it

| Where | Code | API |
|---|---|---|
| Product grid, product page | `src/lib/api.js` (`normalizeProduct`, `deliverySummary`) | `/api/v1/products`, `/api/v1/products/{id}` |
| Categories (menu, home, /collections, shop chips) | `src/lib/categories.js` (`useCategories`) | `/api/v1/categories`; a category page is `/shop?category=<name>` → `?category=<name>` |
| Checkout | `src/lib/shop.js` (`quoteBag`, `applyCoupon`, `placeOrder`), `src/pages/Checkout.jsx` | quote, coupon, checkout with `customer: { name, phone }` |
| Order page `/account/orders/{id}` and `/checkout/return?order={id}` | `src/pages/Order.jsx`, `src/components/order/DownloadList.jsx` | `/api/orders/{id}?refresh=1`, per-item `downloads` |
| My Account → My downloads | `src/pages/Account.jsx` | `/api/library` |
| Download button | `requestDownload` in `src/lib/shop.js` | `POST /api/orders/{id}/downloads` – a new link per click, then `window.location.href` |

Notes
- "Featured" (home rail and `/shop?view=featured`) shows products with `featured: true`.
- Reviews (`GET /api/v1/products/{id}/reviews`) are optional; the section stays hidden when the endpoint returns nothing.
- Dev preview: in `npm run dev` only, My Account lists two sample orders (`DEMO-PAID` with files, `DEMO-PREPARING`
  without) from `src/dev/mockOrders.js`. They are never part of the production build.

## Frontend configuration

| Setting | Meaning |
|---|---|
| `vercel.json` rewrite | `https://www.ivanas.store/api/*` → `https://api.ivanas.store/api/*`, so the login cookie is first-party |
| `vite.config.js` proxy | `/api` → `https://api.ivanas.store` (dev only) |
| `VITE_BACKEND_URL` | Backend origin; empty (default) = same origin as the site, via the rewrite/proxy above |
| `VITE_API_BASE` | Catalogue API (default `https://api.ivanas.store/api/v1`) |
