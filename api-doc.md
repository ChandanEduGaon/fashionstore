API reference

Base URL: https://ivanascrapper.lootmarket.store/api/v1

- Read-only: only GET works.
- No login is needed. The panel password doesn't apply to the API.
- Any website can call it from a browser (CORS is open to all sites).

┌───────────────────────────────────┬──────────────────────────────────────┐
│             Endpoint              │           What it returns            │
├───────────────────────────────────┼──────────────────────────────────────┤
│ GET /api/v1                       │ The list of endpoints                │
├───────────────────────────────────┼──────────────────────────────────────┤
│ GET /api/v1/products              │ Product list (paged)                 │
├───────────────────────────────────┼──────────────────────────────────────┤
│ GET /api/v1/products/{id}         │ One product with full details        │
├───────────────────────────────────┼──────────────────────────────────────┤
│ GET /api/v1/products/{id}/reviews │ That product's saved reviews (paged) │
└───────────────────────────────────┴──────────────────────────────────────┘

1. GET /api/v1/products

┌────────┬─────────┬───────────────────────────────────────────────────────┐
│ Param  │ Default │                        Meaning                        │
├────────┼─────────┼───────────────────────────────────────────────────────┤
│ limit  │ 20      │ 1–100                                                 │
├────────┼─────────┼───────────────────────────────────────────────────────┤
│ offset │ 0       │ Number of items to skip                               │
├────────┼─────────┼───────────────────────────────────────────────────────┤
│ q      │ –       │ Search in name or brand                               │
├────────┼─────────┼───────────────────────────────────────────────────────┤
│ source │ –       │ Site, e.g. flipkart                                   │
├────────┼─────────┼───────────────────────────────────────────────────────┤
│ latest │ false   │ true keeps only the newest scrape of each product URL │
└────────┴─────────┴───────────────────────────────────────────────────────┘

GET /api/v1/products?source=flipkart&latest=true&limit=20&offset=0
{
  "data": [
    {
      "id": "20261206-112257-b6f8",
      "name": "Starly Embellished Stitched Lehenga with Jacket",
      "brand": "Starly",
      "price": 1299,
      "original_price": 3999,
      "discount": "67% off",
      "currency": "INR",
      "rating": 4.1,
      "total_reviews_on_site": 260,
      "reviews_saved": 50,
      "thumbnail": "https://ivanascrapper.lootmarket.store/files/<id>/images/product/<hash>.webp",
      "source_website": "www.flipkart.com",
      "product_url": "https://www.flipkart.com/...",
      "scraped_at": "2026-12-06T10:26:43.743Z",
      "links": {
        "self": "https://ivanascrapper.lootmarket.store/api/v1/products/<id>",
        "reviews": "https://ivanascrapper.lootmarket.store/api/v1/products/<id>/reviews"
      }
    }
  ],
  "total": 1,
  "limit": 20,
  "offset": 0
}

2. GET /api/v1/products/{id}

It returns every field from the list item except thumbnail, plus the fields below:
{
  "data": {
    "id": "...", "name": "...", "brand": "...", "price": 1299, "original_price": 3999,
    "discount": "67% off", "currency": "INR", "rating": 4.1,
    "total_reviews_on_site": 260, "reviews_saved": 50,
    "source_website": "www.flipkart.com", "product_url": "...", "scraped_at": "...",

    "description": "...",
    "category": "...",
    "breadcrumbs": ["Clothing", "Women", "..."],
    "sku": null,
    "product_id": "...",
    "rating_scale": 5,
    "total_ratings": 1250,
    "availability": "InStock",
    "color": "...",
    "size": "...",
    "material": null,
    "seller": { "name": "..." },
    "specifications": { "Fabric": "Georgette", "Pattern": "Embellished" },
    "variants": [],
    "images": [
      { "url": "https://ivanascrapper.lootmarket.store/files/<id>/images/product/<hash>.webp",
        "source_url": "https://rukminim1.flixcart.com/..." }
    ],
    "review_url": "https://www.flipkart.com/.../product-reviews/...",
    "statistics": {
      "total_reviews_on_site": 260,
      "reviews_saved": 50,
      "reviews_with_images": 32,
      "product_images": 6
    },
    "links": { "self": "...", "reviews": "..." }
  }
}

3. GET /api/v1/products/{id}/reviews

┌────────────┬─────────┬───────────────────────────────────────────────────────────────┐
│   Param    │ Default │                            Meaning                            │
├────────────┼─────────┼───────────────────────────────────────────────────────────────┤
│ limit      │ 20      │ 1–100                                                         │
├────────────┼─────────┼───────────────────────────────────────────────────────────────┤
│ offset     │ 0       │ Number of items to skip                                       │
├────────────┼─────────┼───────────────────────────────────────────────────────────────┤
│ has_images │ –       │ true = only reviews with photos, false = only reviews without │
└────────────┴─────────┴───────────────────────────────────────────────────────────────┘

GET /api/v1/products/<id>/reviews?limit=10&offset=0&has_images=true
{
  "data": [
    {
      "index": 0,
      "text": "good",
      "images": [
        { "url": "https://ivanascrapper.lootmarket.store/files/<id>/images/reviews/<hash>-1200-q75.webp",
          "source_url": "https://rukminim1.flixcart.com/blobio/..." }
      ]
    }
  ],
  "total": 32,
  "limit": 10,
  "offset": 0,
  "product": { "id": "<id>", "name": "...", "total_reviews_on_site": 260 }
}

Things to know

- Missing fields: any field the scraper didn't find is null, or empty ([] or {}) for lists. Values are never guessed. For example, your Flipkart product that hit the 429 would have name: null and price: null but still list its reviews.
- Images: url is our saved WebP copy, served over HTTPS; it's null if the download failed. source_url is the original image on the shop's site.
- Reviews: each review has only text and images, because that's all the scraper saves (no rating, author or date).
- Re-fetches: every scrape, including a re-fetch, gets its own id. Use latest=true to skip older copies.
- Deleted products: once deleted in the panel, a product returns 404 straight away.

Errors

{ "error": "message" }
- 400: a bad parameter, e.g. limit=500.
- 404: an unknown product id or endpoint.
- 405: a method other than GET.

================================================================================

Store backend API (Ivana's Store)

This describes the store backend running at https://ivanascrapper.lootmarket.store, which the storefront calls for login, checkout and orders.
Everything marked VERIFIED was observed by calling the live backend on 2026-12-06.
Items marked NOT YET VERIFIED need a signed-in session to observe, and still need confirming.

Base URL: https://ivanascrapper.lootmarket.store/api
Storefront: https://www.ivanas.store (Vercel; https://ivanas.store redirects to www).
- The storefront always calls /api/... on its own domain, and the request is forwarded to the base URL:
  - Production: vercel.json rewrites https://www.ivanas.store/api/* to https://ivanascrapper.lootmarket.store/api/*
  - Development: vite.config.js proxies http://localhost:5173/api/* the same way
- The session cookie is shop_session (HttpOnly; Secure; SameSite=None; Path=/api). Through the rewrite it is a first-party cookie on www.ivanas.store.

General rules (VERIFIED)
- JSON in, JSON out. A body that isn't a JSON object returns 400 {"error":"Body is not a JSON object"}.
- Field names are snake_case.
- Money is in rupees, as plain numbers (e.g. 1789 = ₹1,789). Currency is "INR".
- Errors: {"error":"message"}. Item-level problems add "item_errors" (see B1).
- Unknown paths under /api/auth, /api/checkout and /api/orders return 404 {"error":"Unknown shop endpoint"}.
- Other /api/* paths, outside /api/v1 and the shop routes above, are behind nginx HTTP basic auth (401 HTML page).
- Wrong method returns 405, e.g. {"error":"POST only"}.
- Responses carry Cache-Control: no-store.
- Endpoints that need a session return 401 {"error":"Sign in first"} when signed out.

Origin / CORS (VERIFIED)
- Allowed browser origins are configured on the backend in SHOP_ORIGINS.
- A request from any other Origin gets 403: {"error":"This website is not allowed to call the shop API (add it to SHOP_ORIGINS)"}
- A request with no Origin header (e.g. server-to-server or curl) is allowed.
- For allowed origins the response includes:
  - Access-Control-Allow-Origin: <that origin>
  - Access-Control-Allow-Credentials: true
  - Access-Control-Allow-Methods: GET, POST, OPTIONS
  - Access-Control-Allow-Headers: content-type, authorization
  - Access-Control-Max-Age: 600
- An OPTIONS preflight returns 204.
- SHOP_ORIGINS must include https://www.ivanas.store (VERIFIED allowed on 2026-12-06) and http://localhost:5173 for development.

Session (VERIFIED)
- /auth/otp/verify sets a session cookie that lasts 30 days. The storefront sends credentials: "include".
- The verify response also returns a bearer token (see A2).

┌────────┬──────────────────────────────┬───────────┬──────────────────────────────────────────────┐
│ Method │ Endpoint                     │ Auth      │ Purpose                                      │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/auth/otp/request        │ –         │ Email a login code                           │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/auth/otp/verify         │ –         │ Verify code, start session                   │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ GET    │ /api/auth/me                 │ Session   │ Current user (401 when signed out)           │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/auth/logout             │ –         │ End session                                  │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/checkout/quote          │ –         │ Server-side pricing of a bag                 │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/checkout                │ Session   │ Create order + payment                       │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ GET    │ /api/orders                  │ Session   │ The signed-in user's orders                  │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ GET    │ /api/orders/{id}             │ Session   │ One order                                    │
├────────┼──────────────────────────────┼───────────┼──────────────────────────────────────────────┤
│ POST   │ /api/webhooks/cashfree       │ Signature │ Cashfree payment notifications               │
└────────┴──────────────────────────────┴───────────┴──────────────────────────────────────────────┘

/api/checkout/config does not exist (404 "Unknown shop endpoint"). GET /api/auth/logout returns 404 because logout is POST only.

--------------------------------------------------------------------------------
A. Authentication

A1. POST /api/auth/otp/request

Request
{ "email": "customer@example.com" }

Errors (VERIFIED)
- 400 {"error":"Enter a valid email address"}: email missing or malformed.

200 (VERIFIED)
{ "ok": true, "expires_in_seconds": 600 }    (the code is valid for 10 minutes)
Rate-limit responses: NOT YET VERIFIED.

A2. POST /api/auth/otp/verify

Request
{ "email": "customer@example.com", "code": "123456" }

Errors (VERIFIED)
- 400 {"error":"Enter a valid email address"}
- 400 {"error":"Enter the 6-digit code"}: the code is not 6 digits.
- 400 {"error":"The code has expired or was already used. Ask for a new one."}

200 (VERIFIED). Also sets the session cookie. The storefront relies on the cookie and stays signed in across reloads.
{
  "token": "oOlf...ZBvE",
  "expires_at": "2027-01-05T13:04:41.488Z",
  "customer": { "id": 2, "email": "test@gmail.com", "name": null, "phone": null, "created_at": "2026-12-06T12:55:01.154Z" },
  "new_account": false
}
- The session lasts 30 days (expires_at).
- "token" can be used as a bearer token by non-browser clients. The backend allows the Authorization header. The storefront uses the cookie and ignores the token.
Wrong-code and attempt-limit messages: NOT YET VERIFIED. They need a live code.

A3. GET /api/auth/me

Signed out (VERIFIED)
- 401 {"error":"Not signed in"}

Signed in (VERIFIED)
200
{ "customer": { "id": 2, "email": "test@gmail.com", "name": null, "phone": null, "created_at": "2026-12-06T12:55:01.154Z" } }

A4. POST /api/auth/logout

200 {"ok":true}    (VERIFIED, also when not signed in)

--------------------------------------------------------------------------------
B. Checkout

B1. POST /api/checkout/quote (no session needed): VERIFIED

Prices a bag from the product catalogue. Any price sent by the client is ignored.

Request
{
  "items": [
    { "product_id": "20261206-122617-ea53", "size": "M", "quantity": 2 },
    { "product_id": "20261206-121929-bb8d", "size": "S", "quantity": 1 }
  ]
}

Request rules
- items: at most 30 different lines. 31 or more gets 400 {"error":"At most 30 different items per order"}.
- quantity: 1–10. It defaults to 1 if omitted.
- Duplicate product_id + size lines are merged, with their quantities summed.
- size: required when the product has sizes. It must be one of the product's sizes.

200
{
  "currency": "INR",
  "items": [
    {
      "product_id": "20261206-122617-ea53",
      "name": "FABZARI Women Floral Embroidered Regular Thread Work Pure Cotton Kurta with Palazzos & With Dupatta",
      "brand": "FABZARI",
      "image_url": "https://ivanascrapper.lootmarket.store/files/20261206-122617-ea53/images/product/7d0d...-1200-q75.webp",
      "size": "M",
      "unit_price": 1789,
      "quantity": 3,
      "line_total": 5367
    },
    {
      "product_id": "20261206-121929-bb8d",
      "name": "Anouk Women Ethnic Motifs Embroidered Regular Velvet Kurta with Farshi & With Dupatta",
      "brand": "Anouk",
      "image_url": "https://...",
      "size": "S",
      "unit_price": 2899,
      "quantity": 1,
      "line_total": 2899
    }
  ],
  "subtotal": 8266,
  "shipping": 0,
  "total": 8266
}

Shipping: 0 was returned for subtotals of ₹1,789, ₹3,578 and ₹8,266. Any shipping rule below ₹1,789 is NOT YET VERIFIED.

Errors
- 400 {"error":"The bag is empty"}: items missing or empty.
- 400 {"error":"Body is not a JSON object"}
- 400 {"error":"At most 30 different items per order"}
- 400 with item_errors. If any line has a problem, the whole quote is rejected:
{
  "error": "Some items in the bag cannot be ordered",
  "item_errors": [
    { "index": 0, "product_id": "20261206-121929-bb8d", "error": "choose a size: XS, S, M, L, XL, XXL" }
  ]
}
  index is the position in the request's items array. Observed item error messages:
  - "invalid product_id": product_id missing or not a string. product_id is then null.
  - "product not found"
  - "choose a size: XS, S, M, L, XL, XXL"
  - "size \"XXXXL\" is not available (S, M, L, XL, XXL, 3XL)"
  - "quantity must be 1-10"

B2. POST /api/checkout (session required)

Signed out (VERIFIED)
- 401 {"error":"Sign in first"}

Validation (VERIFIED)
- No address: 400 {"error":"Add a delivery address"}
- Invalid address: 400 with field_errors (keys match the address fields):
{
  "error": "Check the delivery address",
  "field_errors": {
    "name": "Name must be 2-120 characters",
    "line1": "Address line 1 must be 3-200 characters",
    "city": "City must be 2-100 characters",
    "state": "State must be 2-100 characters",
    "phone": "Enter a 10-digit Indian mobile number",
    "pincode": "Enter a 6-digit PIN code"
  }
}
- Cashfree failure: 502. The order is still created, with status "cancelled" and the reason in payment_error, e.g. "Payment provider error: authentication Failed" (observed 2026-12-06: Cashfree rejected the backend's API credentials).

Success response: NOT YET VERIFIED (no successful Cashfree session yet).
The storefront currently sends:
{ "items": [...as B1...], "address": { "name", "phone", "line1", "line2", "city", "state", "pincode" } }
(items use the B1 format: product_id, size, quantity) and expects a Cashfree payment session id back. It accepts payment_session_id, order_id and mode, or the camelCase equivalents. Item problems should use the same 400 item_errors format as B1. Cashfree should return the customer to https://www.ivanas.store/checkout/return?order={orderId}.

B3. POST /api/checkout/coupon (session optional)

Validates a coupon against the bag. If the shopper is signed in, "once per customer" is checked straight away.

Request
{ "coupon_code": "TEST10", "items": [...as B1...] }

200
{ "ok": true, "message": "Coupon TEST10 applied: you save ₹50",
  "subtotal": 2568, "discount": 50, "shipping": 0, "total": 2518,
  "coupon": { "code": "TEST10", "description": "10% off", "discount_type": "percent", "discount_value": 10 },
  "items": [...as B1...] }

Errors: 400 with coupon_error (also echoed in error). Show the message under the input.
- "Enter a coupon code" (VERIFIED)
- "This coupon code is not valid" (VERIFIED)
- "This coupon has expired", "You have already used this coupon", "Add items worth ₹500 more…"

Coupons in B1 and B2
- B1 /checkout/quote also accepts coupon_code and returns the same discount, coupon and message fields. A coupon that no longer applies gets 400 with coupon_error (VERIFIED with an unknown code).
- B2 /checkout accepts coupon_code and checks it again before creating the order. If it's no longer valid you get 400 with coupon_error; otherwise Cashfree is charged the discounted total.
- Orders (C1, C2) include discount and coupon_code.

How the storefront uses it (src/pages/Checkout.jsx, src/lib/shop.js)
- Apply calls B3. The applied code is kept in checkout state and in sessionStorage (ivanas.coupon.v1).
- Every bag change re-prices through B1 with coupon_code. A coupon_error removes the coupon and shows the reason.
- Remove clears the code and re-prices without it.
- Pay sends coupon_code. A coupon_error removes the coupon, re-prices, and asks the shopper to check the new total.

--------------------------------------------------------------------------------
C. Orders (session required)

Signed out (VERIFIED)
- GET /api/orders: 401 {"error":"Sign in first"}
- GET /api/orders/{id}: 401 {"error":"Sign in first"}

C1. GET /api/orders (VERIFIED)
200
{ "data": [], "total": 0, "limit": 20, "offset": 0 }
This is a paginated list of Order objects, newest first.

Order object (VERIFIED)
{
  "id": "ORD-20261206-2CBF3C3B",
  "status": "cancelled",            // observed: cancelled. Other values (pending, paid, failed…) NOT YET VERIFIED
  "currency": "INR",
  "items": [ { "product_id", "name", "brand", "image_url", "size", "unit_price", "quantity", "line_total" } ],   // as in B1
  "subtotal": 1789,
  "shipping": 0,
  "total": 1789,
  "shipping_address": { "name", "phone", "line1", "line2", "city", "state", "pincode", "country": "IN" },
  "payments": [],
  "payment_error": "Payment provider error: authentication Failed",   // null when there is none
  "created_at": "2026-12-06T13:09:47.273Z",
  "paid_at": null
}

C2. GET /api/orders/{id} (VERIFIED)
200 { "data": <Order object> }
The storefront adds ?refresh=1 on the payment return page. The backend accepts it (200, about 1 s); whether it re-checks Cashfree is NOT YET VERIFIED.

C3. Delivery tracking fields (PROPOSED: not in the backend yet)

The order page shows a timeline: Ordered → Shipped → Out for delivery → Delivered.
Add these optional fields to the Order object (C1, C2). Any can be null.
{
  "fulfillment_status": "processing" | "shipped" | "out_for_delivery" | "delivered",
  "shipped_at": "2026-12-04T17:26:00Z",
  "out_for_delivery_at": null,
  "delivered_at": null,
  "expected_delivery": null,          // optional date. Without it the site shows shipped_at + 7–8 days
  "tracking": { "courier": "Delhivery", "number": "DLV5521098734", "url": "https://..." }
}
- A step counts as done when its timestamp is set or fulfillment_status has reached it. Setting delivered_at alone marks every step done.
- "Ordered" uses paid_at, or created_at if paid_at is missing.
- The timeline is only shown for orders with status "paid".
- Also accepted: tracking.awb, or top-level courier, tracking_number and tracking_url.

Dev preview: in npm run dev only, the account page lists four sample orders (DEMO-ORDERED, DEMO-SHIPPED, DEMO-OUT-FOR-DELIVERY, DEMO-DELIVERED) from src/dev/mockOrders.js. They are excluded from production builds.

--------------------------------------------------------------------------------
D. Webhook

D1. POST /api/webhooks/cashfree

VERIFIED
- An unsigned or invalid request gets 401 {"error":"bad signature"}.
- GET gets 405 {"error":"POST only"}.

Cashfree signs webhooks with x-webhook-signature = Base64(HMAC-SHA256(x-webhook-timestamp + rawBody, Cashfree secret key)).
Configure it in Cashfree Dashboard → Developers → Webhooks: https://ivanascrapper.lootmarket.store/api/webhooks/cashfree

--------------------------------------------------------------------------------
E. Frontend configuration

┌──────────────────────┬──────────────────────────────────────────────────────────────────────────┐
│ Variable / setting   │ Meaning                                                                  │
├──────────────────────┼──────────────────────────────────────────────────────────────────────────┤
│ vite.config.js proxy │ /api → https://ivanascrapper.lootmarket.store (dev only)                 │
│ VITE_BACKEND_URL     │ Production backend origin; empty = same origin as the site              │
│ VITE_API_BASE        │ Product catalogue API (default https://ivanascrapper.lootmarket.store/api/v1) │
└──────────────────────┴──────────────────────────────────────────────────────────────────────────┘
