# Ivana's Store — Women's Fashion Storefront

React · Vite · Tailwind CSS v4 · Framer Motion · Lucide · React Router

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
| `VITE_BACKEND_URL` | Your backend origin, e.g. `https://api.your-domain.com`. Leave empty if the backend serves `/api` on the same domain as the site. |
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

## Hosting
`dist/` is a static single-page app. Configure your host to serve `index.html` for unknown paths (SPA fallback), so that routes like `/checkout/return` work on refresh. Vercel, Netlify, Cloudflare Pages and Nginx all support this.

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
