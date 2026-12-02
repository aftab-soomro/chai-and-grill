# Chai & Grill — Express Kitchen · Online Food Ordering System

Chai & Grill is a local chai, BBQ and karahi restaurant in Pakistan that used to take every order by hand on
WhatsApp: customers asked for prices, staff worked out deals and delivery charges, and every order had to be
confirmed manually. This app moves that work online. Customers order from a live menu and pay cash on delivery
or online, then track their order in real time. The kitchen runs everything from an admin dashboard.

**Live demo:** https://your-app-name.vercel.app ← replace with your Vercel URL after deploying

---

## Features

### For customers
- **Home page** – black hero with “Near, far, wherever you are — we are delivering!”, *Hot selling*, *Today's Deals*, *Our Branches* (both Sukkur branches with tap-to-call numbers), live open/closed badge, “how it works”
- **Menu** – category tabs (Pizza, Chai & Drinks, Paratha & Breakfast, BBQ & Grill, Karahi & Handi, Rolls & Burgers, Deals, Veggie Special, Extras), instant search, food photos, deal contents, “Hot Selling” and low-stock badges; sold-out and unavailable items are greyed out
- **Pizza sizes** – Small, Regular, Large, Regular Kabab Stuffed and Large Kabab Stuffed, each with its own price; cards show “From Rs …” and a size picker. The same pizza in two sizes is two separate cart lines, and the chosen size is shown in the cart, checkout, success page, tracking, My Orders and the kitchen board
- **Cart saved in MongoDB** – follows the customer across devices; change quantities, remove items, clear the cart; live subtotal, delivery charge and total
- **Checkout** – name, mobile, alternative mobile, address, street address and notes (name/phone pre-filled from the account, address remembered from the last order); Pakistani number validation (`03XXXXXXXXX`); Cash on Delivery or Online payment
- **Simulated online payment** – a payment page clearly labelled *“Demo payment — no real money”* with a short fake processing delay
- **Order success page** – order number, live-tracking link and a **Confirm on WhatsApp** button that opens a chat with the order number, items and total already typed
- **Live tracking** – progress stepper with a time for every step, refreshed every 5 seconds; polling stops once the order is delivered or cancelled
- **My Orders** – status badges, one-tap **Reorder**, **Cancel** while the order is still “Received”
- Sign up / log in / log out

### For the kitchen (admin only)
- **Dashboard** – today's orders, today's revenue, pending orders, top 5 selling items, last 10 orders
- **Orders board** – kanban columns per status, one-click *move to next status* and *cancel*, auto-refresh every 10 seconds, highlighted new orders with a toast and a tab-title counter
- **Menu management** – create, edit, delete (with confirmation), toggle availability, edit stock inline, mark as deal or popular, add/edit/remove sizes with their own prices
- **Categories** – create, rename, reorder, delete (blocked while items still use the category)
- **Settings** – delivery charge, free-delivery threshold, open/closed switch, WhatsApp number, opening hours
- **Users** – every account with its order count and total spent

### Built-in business rules
- **Prices are never trusted from the browser.** At checkout the server reads the saved cart and prices every item — and every chosen size — from the database, then calculates the subtotal, delivery charge and total itself (`lib/orders.js`, `lib/pricing.js`).
- **Delivery charge** comes from Settings and is free when the subtotal reaches the free-delivery threshold.
- **Stock is reserved atomically.** Each item is decremented with a conditional update (`stock >= quantity`), so two customers can never buy the last portion. If any item fails, stock already taken is given back and the order is rejected with a message naming the item. `stock: null` means unlimited.
- **Closed restaurant** – checkout is refused with “Restaurant is closed…” while Settings.isOpen is off.
- **Cancelling** – customers can cancel only while the order is `RECEIVED`; cancelling (by customer or admin) restores stock.
- **Status flow** – `RECEIVED → PREPARING → OUT_FOR_DELIVERY → DELIVERED`, one step at a time; admins can cancel any time before delivery. Every change is appended to `statusHistory`. Cash-on-delivery orders are marked paid when delivered.
- **Payment gateway adapter** – `lib/payment.js` exposes one `charge()` method. Replacing the simulated gateway with JazzCash, Easypaisa or Stripe means writing another object with the same method; nothing else changes.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, JavaScript |
| Styling | Tailwind CSS 4 (custom chai/grill/cream design tokens), no UI library |
| Database | MongoDB Atlas + Mongoose 9, cached connection for serverless (`lib/db.js`) |
| Auth | JWT signed with `jose`, stored in an httpOnly + secure + sameSite cookie; passwords hashed with `bcryptjs` |
| Validation | `zod` on every API input |
| Live updates | Polling (5 s tracking, 10 s kitchen board) — works on Vercel serverless, no websockets |
| Hosting | Vercel (zero extra config) |

Auth and role checks use one helper, `lib/auth.js` (`getCurrentUser`, `requireUser`, `requireAdmin`), called inside
route handlers and server layouts. No Next.js middleware is used.

---

## Screenshots

| Home | Menu |
| --- | --- |
| ![Home page](docs/screenshots/home.jpg) | ![Menu page](docs/screenshots/menu.jpg) |

| Checkout | Live tracking |
| --- | --- |
| ![Checkout](docs/screenshots/checkout.jpg) | ![Order tracking](docs/screenshots/tracking.jpg) |

| Admin dashboard | Kitchen orders board |
| --- | --- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![Orders board](docs/screenshots/admin-orders.jpg) |

| Menu management | Mobile cart |
| --- | --- |
| ![Menu management](docs/screenshots/admin-menu.jpg) | ![Mobile cart](docs/screenshots/mobile-cart.jpg) |

---

## Project structure

```
app/                    Pages (App Router) and API routes
  api/                  JSON API — every route: zod validation, try/catch, { success, data | error }
  admin/                Admin pages (protected once in admin/layout.js)
  orders/[id]/          Tracking, success and payment pages
components/             UI components (client components marked "use client")
  admin/                Orders board, menu/category managers, settings form
lib/                    Server logic and helpers
  db.js                 Cached MongoDB connection
  auth.js               JWT session + getCurrentUser / requireUser / requireAdmin
  validators.js         zod schemas for all inputs
  orders.js             Checkout, stock reservation, cancel, status flow, payment
  cart.js, menu.js      Cart and menu queries
  pricing.js            Subtotal / delivery / total maths (single source of truth)
  payment.js            Payment gateway adapter (simulated)
  utils.js, constants.js
models/                 Mongoose models: User, Category, MenuItem, Cart, Order, Settings, Counter
scripts/                seed.js, seed-data.js, export-db.js
database/               Exported collections (JSON) — the database deliverable
```

---

## Run it locally

**Requirements:** Node.js 20.9 or newer and a MongoDB Atlas cluster (the free tier is fine).

```bash
git clone https://github.com/aftab-soomro/chai-and-grill.git
cd chai-and-grill
npm install
cp .env.example .env.local      # then fill in the values below
npm run seed                    # creates the demo data
npm run dev                     # http://localhost:3000
```

### Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `MONGODB_URI` | yes | Atlas connection string. If it has no database name, `chai-and-grill` is used. |
| `JWT_SECRET` | yes | Long random string for signing login tokens: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `NEXT_PUBLIC_APP_URL` | optional | Public site URL, used in WhatsApp tracking links and metadata. On Vercel the request host is used if this is missing. |

**Troubleshooting:** if you see `queryTxt ETIMEOUT`, your network is blocking the DNS lookup that
`mongodb+srv://` addresses need. Use a different network, or use the standard `mongodb://host1,host2,host3/...`
connection string from Atlas (Connect → Drivers → an older Node.js driver version).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build |
| `npm start` | Run the production build |
| `npm run seed` | **Clears** the database and inserts 9 categories, the full Express Kitchen menu (20 pizzas with sizes, veggie specials, extras, chai, BBQ, karahi, rolls and 4 deals), users, settings with both Sukkur branches, and 8 sample orders |
| `npm run export-db` | Exports every collection to `database/<collection>.json` |

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@chaiandgrill.pk` | `Admin@123` |
| Customer | `customer@test.pk` | `Customer@123` |

The demo customer already has two items in their saved cart, which shows that the cart is stored in the database.
The other sample customers (`ayesha@test.pk`, `bilal@test.pk`) use the password `Customer@123` too.
Sample orders are spread over the last 7 days, so re-run `npm run seed` shortly before a demo to keep
“today's” dashboard numbers filled.

---

## API reference

All routes return `{ "success": true, "data": … }` or `{ "success": false, "error": "…" }` with a matching HTTP status
(400 invalid input, 401 not logged in, 403 not allowed, 404 not found, 409 conflict such as out of stock or restaurant closed).

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | public | Create a customer account and log in |
| POST | `/api/auth/login` | public | Log in (sets the session cookie) |
| POST | `/api/auth/logout` | public | Log out (clears the cookie) |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/menu?category=&q=` | public | Menu, filtered by category slug and/or search text |
| GET | `/api/menu/:id` | public | One menu item |
| GET / POST / PATCH / DELETE | `/api/cart` | user | Read cart · add item · set quantity · remove item (`?menuItemId=`) or clear |
| GET / POST | `/api/orders` | user | My orders · checkout |
| GET | `/api/orders/:id` | owner or admin | One order (polled by the tracking page) |
| POST | `/api/orders/:id/cancel` | owner | Cancel while `RECEIVED` |
| POST | `/api/orders/:id/pay` | owner | Simulated online payment |
| POST | `/api/orders/:id/reorder` | owner | Copy a past order into the cart |
| GET / POST | `/api/admin/menu` | admin | All items · create item |
| PATCH / DELETE | `/api/admin/menu/:id` | admin | Update (incl. toggles and stock) · delete |
| GET / POST | `/api/admin/categories` | admin | List with item counts · create |
| GET / PATCH / DELETE | `/api/admin/categories/:id` | admin | Read · update · delete (only when empty) |
| GET | `/api/admin/orders?status=&limit=` | admin | Orders, optionally filtered by status |
| PATCH | `/api/admin/orders/:id/status` | admin | Move to the next status or cancel |
| GET | `/api/admin/stats` | admin | Dashboard numbers |
| GET / PATCH | `/api/admin/settings` | admin | Restaurant settings |
| GET | `/api/admin/users` | admin | Users with order counts |

---

## Database export (`/database`)

`npm run export-db` writes every collection to `database/<collection>.json` in MongoDB Extended JSON, so ids and
dates survive a re-import (`mongoimport --jsonArray`). User documents contain bcrypt hashes only, never plain
passwords. See [`database/README.md`](database/README.md).

---

## Deployment

1. **MongoDB Atlas** – create a free cluster and a database user. Under **Network Access**, allow `0.0.0.0/0`
   (Vercel's servers don't have fixed IP addresses, so this is required).
2. **Seed and export** – with `MONGODB_URI` pointing to Atlas in `.env.local`, run `npm run seed` and then
   `npm run export-db`. Commit the `database/` folder.
3. **GitHub** – push the project to a **public** GitHub repository (`.env.local` is git-ignored and never pushed).
4. **Vercel** – *Add New → Project*, import the repository, then add the environment variables
   `MONGODB_URI` and `JWT_SECRET` (optionally `NEXT_PUBLIC_APP_URL` set to your Vercel URL) and click **Deploy**.
   No other configuration is needed.
5. **Test the live link** – sign up, add to cart, check out with Cash on Delivery, check out with Online payment,
   track the order, then log in as admin and move the order through every status on the orders board.

Before the demo, set your real WhatsApp number in **Admin → Settings** so the *Confirm on WhatsApp* button opens a
chat with the restaurant.
