# Ivana's Store — Digital Products Storefront (ebooks, PDFs, templates)

React · Vite · Tailwind CSS v4 · Framer Motion · Lucide · React Router

Live site: **https://www.ivanas.store** (hosted on Vercel).

This repository is the **frontend only**. Login, checkout and orders are handled by your own backend, which must implement the API in [`api-doc.md`](./api-doc.md) under "Store backend API".

## Run locally

```bash
npm install
cp .env.example .env     # set VITE_BACKEND_URL to your backend
npm run dev              # http://localhost:5173
npm run build            # static build in dist/
```

| Variable | Meaning |
|---|---|
| `VITE_BACKEND_URL` | Leave **empty**. The site calls `/api/...` on its own domain and it is forwarded to the backend (`vercel.json` in production, `vite.config.js` in development). |
| `VITE_API_BASE` | Product catalogue API (defaults to the production catalogue) |

`VITE_` values are compiled into the public site. Never put payment keys or other secrets in them.

## Backend requirements (summary)
- Endpoints, bodies and responses are listed in `api-doc.md`:
  - `/api/auth/otp/request`, `/api/auth/otp/verify`, `/api/auth/me`, `/api/auth/logout`
  - `/api/checkout/config`, `/api/checkout/quote`, `/api/checkout`
  - `/api/orders`, `/api/orders/:id`
  - the Cashfree webhook
- Sessions use an `ivs_session` HttpOnly cookie. The frontend sends `credentials: "include"`.
- If the backend is on a different origin, it must send:
  - `Access-Control-Allow-Origin: <storefront origin>`
  - `Access-Control-Allow-Credentials: true`
  - and the cookie must be `SameSite=None; Secure`, unless the backend is on a subdomain of the same site.
- Checkout uses **Cashfree**:
  - The backend creates the order and returns `paymentSessionId` and `mode`.
  - The storefront opens Cashfree's hosted checkout with the official JS SDK.
  - Cashfree then returns the customer to `/checkout/return?order={id}`.
  - Cashfree keys stay on the backend only.
- Prices sent by the browser are informational only. The backend must re-price every order from the catalogue API.

## Hosting (Vercel)
`vercel.json` does three things:
- Forwards `/api/*` to `https://ivanascrapper.lootmarket.store/api/*`, so login cookies are first-party on `www.ivanas.store`.
- Serves `index.html` for every other path, so `/shop`, `/account` and `/checkout/return` work on refresh.
- Caches the hashed `/assets/*` files for a year and keeps `sw.js` uncached.

In the Vercel project, `VITE_BACKEND_URL` must be unset or empty.

The backend's `SHOP_ORIGINS` must include `https://www.ivanas.store`, and Cashfree's return URL must be `https://www.ivanas.store/checkout/return?order={id}`.

## Structure
- `src/lib/api.js`: catalogue API client and product normaliser.
- `src/lib/http.js`: client for your store backend.
- `src/lib/cashfree.js`: loads Cashfree's JS SDK and opens checkout.
- `src/context/`: `AuthContext` (signed-in user) and `StoreContext` (bag and wishlist in localStorage).
- `src/pages/`:
  - Home, Shop, Product, Collections, Wishlist
  - Login, Checkout, Order (return page and order detail), Account
  - Info pages, 404

## Design system
`src/index.css` removes Tailwind's default palette, so only `ivory`, `espresso` and `champagne` (and their opacities) exist.

## Before launch
- The policy copy in `src/lib/pages.js` is deliberately general. Replace it with your final legal text.
- The footer social links point to the platform home pages. Replace them with your handles.
- The newsletter form has no backend yet.
- The editorial photography is from Unsplash (`src/lib/media.js`). Replace it with your own imagery.
