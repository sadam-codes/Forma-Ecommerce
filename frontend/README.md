# Forma frontend

React, TypeScript, Tailwind CSS, Context API, and Axios.

Styling uses Tailwind utilities with shared color tokens and reusable component
classes in `src/index.css` for buttons, auth fields, headings, and search. Layouts
adapt to mobile, tablet, and desktop, with compact auth layouts on short screens
and horizontal scrolling inside the admin inventory table on narrow screens.

## Run locally

Copy `.env.example` to `.env`, then run from `frontend`:

```sh
npm install
npm run dev
```

Open http://localhost:5173. Routes: `/signup`, `/login`, `/home` (home),
`/products`, `/profile`, `/cart`, `/checkout`, `/orders`, `/orders/:id`, and
`/admin/products` (admin only).

The frontend calls `/api/v1/users/...` and `/api/v1/products/...`; Vite forwards
the same paths to the backend. To change the backend address, copy `.env.example` to
`.env` and update `API_TARGET`. The default target is the deployed backend at
`https://forma-ecommerce-pi.vercel.app`. For a local backend, set
`API_TARGET=http://localhost:3000`. Restart Vite after changing environment
variables. Never put backend secrets in variables beginning with `VITE_`.

## Vercel deployment

Create a separate Vercel project for the frontend using the same repository.
Set Root Directory to `frontend` and Framework Preset to Vite. The committed
`vercel.json` sets the build command and output directory, proxies `/api/v1/*`
to the deployed backend, and serves `index.html` for frontend routes.

Set the frontend project's environment variable `VITE_API_URL=/api/v1`.
`API_TARGET` is used only by the local Vite development server; production uses
the destination in `vercel.json`. Keep these two backend targets aligned when
changing backend deployments. Do not copy database or JWT secrets into this
project. Redeploy after changing build environment variables.

## Structure

- `src/api/axios.ts`: Axios instance, bearer token, and readable API errors.
- `src/api/auth.ts`, `cart.ts`, `products.ts`: typed mutation and account requests.
- `src/context/`: shared account state, login, signup, logout, and session restore.
- `src/hooks/useAuth.ts`: access account state from components.
- `src/hooks/useApi.ts`: shared GET cancellation, loading, errors and retry.
- `src/components/`: shared layout.
- `src/pages/`: authentication, home, catalog, profile, and admin product management.
- `src/types/`: API and user types.

Page components load on demand. Product search waits 300 ms after typing;
changing a query or leaving a page cancels its pending GET request. Catalog
and cart refresh on focus and every 30 seconds while the tab is visible.
Successful cart changes use the returned cart without an extra GET; failures
refresh current stock. Product save/delete emits one shared refresh event.
Context values and actions stay stable between unrelated renders. Polling and
requests are cleaned up when their owner unmounts, and logout resets cart state.

Logout calls `POST /api/v1/users/logout` before clearing browser credentials.
Each login creates a database session, and protected requests require both a
valid JWT and an unexpired session. Logout revokes only the current session;
other devices remain signed in. Failed logout requests keep the session and
show an error so the user can retry. Expired sessions for a user are pruned on
their next successful login.

Before deploying this change, run `npm run db:setup` in `backend` to create
`public.user_sessions`. Previously issued JWTs have no session ID and will
require a fresh login. The database account needs access to the new table,
using the same access configuration as the existing backend tables.

Shared sign-out behavior lives in `SignOutButton`. Large component styles for
the catalog, inventory summary, navigation, forms, headings, and notifications
live in named classes in `src/index.css`.

Signup creates an account and opens login with a success message. Login stores
only the token and user ID in tab-scoped session storage. On refresh, the account
is fetched from the backend. Passwords are never stored. Admin accounts can view
the users list from their profile. Admin product management supports creating,
editing, and deleting products, with backend guards enforcing permissions.
The catalog uses server-side name search, category filters, sorting, and pagination. Prices are
displayed in USD. Product data comes from the API; there are no seeded UI products.

Example product request (through Vite):

```http
GET /api/v1/products?search=chair&category=Furniture&page=1&limit=12&sort=price-low
```

The paginated response contains `products`, `total`, `page`, `limit`,
`totalPages`, and the full category list in `categories`. Page starts at 1;
limit is 1–100 (default 48). Sort values are `relevant` (newest first),
`price-low`, `price-high`, `name-asc`, and `name-desc`.
Calling `/api/v1/products` without query parameters also returns a paginated
response. Admin inventory uses backend search and pages of 24 products.
Stock edits send `stock` and `expectedStock`; a stale value returns HTTP 409.
Edits to other fields omit stock entirely.

Product images are selected as files, previewed, and uploaded to the admin-only
`POST /api/v1/products/images` endpoint. JPG, PNG, and WebP files up to 4 MB are accepted.
The backend validates image contents, converts them to WebP, and saves the bytes
in PostgreSQL's `public.product_images` table. Images are served through
`GET /api/v1/products/images/:filename`; no local upload folder is used.
Set backend `PUBLIC_API_URL` to the public backend address when deploying, so
uploaded image links use the correct host. Use the backend origin without `/api/v1`.

Run `npm run db:setup` in `backend` before starting the updated backend. This adds
the image creation timestamp to existing databases without removing records.
Replaced/deleted product images are removed only when no product or order uses
them. Failed product saves discard their unused upload. For uploads abandoned
by a browser crash or network failure, schedule `npm run images:cleanup` from
the backend directory daily; it removes unreferenced images older than 24 hours.
This command is provided separately and is not automatically scheduled by Vercel.

```sh
npm run build
npm run lint
npm test
```

Set `PLAYWRIGHT_PORT` to run browser tests on a different port (default 4189).
Backend session-revocation checks run without a database using
`npm run test:sessions` from `backend`.

For deployment, configure the web server to forward `/api` to NestJS and serve
`index.html` for application routes. Vite's development proxy is not a production
server. Alternatively set `VITE_API_URL` to the deployed backend and configure
that backend's CORS allowlist for the frontend origin.

Photography: Unsplash, served locally from `public/auth-interior.jpg`.

Shopping cart lives at `/cart`. Signed-in customers can add products from the
collection, edit quantities, and remove items. Cart state uses Context API and
Axios; cart contents persist in Supabase's `public.carts` and `public.cart_items`.

Authenticated backend endpoints:

| Method | Path | Body |
| --- | --- | --- |
| GET | `/cart` | — |
| POST | `/cart/items` | `{ "productId": "uuid", "quantity": 1 }` |
| PATCH | `/cart/items/:itemId` | `{ "quantity": 2 }` |
| DELETE | `/cart/items/:itemId` | — |

Each response includes `items`, `totalQuantity`, and `subtotal`. Money totals are
decimal strings calculated on the server. Changes require the customer's JWT;
another customer's cart items cannot be edited. Quantities must be positive
integers within current stock. Concurrent cart changes are serialized per user.

Cart changes do not reserve or deduct inventory. Admin product edits update
inventory; cart and product screens refresh on window focus and every 30 seconds.
An unavailable cart quantity is highlighted and can be corrected or removed.
Checkout validates and deducts stock atomically, saves purchase prices and
shipping address, then clears the cart. No payment gateway is required.

`POST /orders/checkout` accepts `{ "shippingAddress": "Full shipping address" }`.
`GET /orders` lists the current customer's orders and `GET /orders/:id` returns
owner-only order details. Prices and totals are calculated by the backend.

All backend paths use the `/api/v1` prefix. Order listing accepts `page`, `limit`
(1–100), and `sort` (`newest`, `oldest`, `total-low`, `total-high`). The response
contains `orders`, `total`, `page`, `limit`, and `totalPages`.
Temporary failures restoring a session preserve its token and show a retry
screen; invalid or expired credentials require login again.
