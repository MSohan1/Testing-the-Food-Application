# Food Props E-commerce — End-to-End Architecture Plan

> Source spec: [testing.txt](testing.txt)
> Target: India-only food props store, inventory-owned, MVP 100 orders/month, ₹0 budget, 3+ month timeline.

---

## 1. Product Scope (locked from spec)

- **Selling:** Food props (own inventory, no dropshipping)
- **Market:** India only, MVP target = 100 orders/month
- **No:** Guest checkout, COD, returns, refunds, exchanges, multi-vendor
- **Yes:** Login/signup, search/filter, reviews, wishlist, coupons, admin dashboard, analytics, GST invoices, OTP/OAuth, inventory tracking
- **Timeline:** 3+ months, ₹0 budget
- **Platform:** Web first (Next.js), mobile app later

---

## 2. System Topology

```
┌─────────────┐      ┌──────────────┐      ┌──────────────┐
│   Browser   │ ───▶ │  Next.js     │ ───▶ │   FastAPI    │
│  (User +    │      │  (Vercel)    │      │   (Render)   │
│   Admin)    │      │  SSR + CSR   │      │  JWT + ORM   │
└─────────────┘      └──────────────┘      └──────┬───────┘
                                                  │
             ┌───────────────┬────────────────────┼──────────────────┐
             ▼               ▼                    ▼                  ▼
      ┌─────────────┐ ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
      │  Neon       │ │  AWS S3      │   │  Razorpay    │   │  Shiprocket  │
      │  Postgres   │ │  (Images)    │   │  (Payments)  │   │  (Logistics) │
      └─────────────┘ └──────────────┘   └──────────────┘   └──────────────┘
                                                │
                                                ▼
                                         ┌──────────────┐
                                         │ MSG91 / SMTP │
                                         │ (OTP + Mail) │
                                         └──────────────┘
```

---

## 3. Tech Stack (pinned)

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 14 (App Router) + TypeScript | SSR for SEO, fast dev |
| Styling | Tailwind CSS + shadcn/ui | Zero-design-cost components |
| State | Zustand (cart/wishlist) + TanStack Query (server state) | Lightweight, no Redux bloat |
| Backend | FastAPI + Pydantic v2 | Python strength |
| ORM | SQLAlchemy 2.0 async + Alembic | Migrations from day one |
| DB | Neon Postgres (India region) | Free tier, serverless |
| Auth | JWT (access + refresh) + OTP via MSG91 | Phase 1: email/pw; Phase 2: OTP |
| Images | AWS S3 + CloudFront | Cheap, scalable |
| Payments | Razorpay (primary), PhonePe (later) | Don't split focus |
| Shipping | Shiprocket API | Best beginner docs |
| Hosting | Vercel (FE) + Render (BE) + Neon (DB) | All free-tier compatible |
| Observability | Sentry + Uvicorn logs | Error tracking from day one |

---

## 4. Database Schema (canonical)

```
users(id, name, email UQ, phone UQ, password_hash, role[user|admin],
      email_verified, phone_verified, created_at, updated_at)

addresses(id, user_id FK, line1, line2, city, state, pincode, is_default)

categories(id, name, slug UQ, parent_id FK NULL)

products(id, name, slug UQ, description, price_paise, mrp_paise,
         gst_rate, hsn_code, stock_qty, category_id FK, is_active,
         created_at, updated_at)

product_images(id, product_id FK, s3_url, sort_order)

carts(id, user_id FK UQ)
cart_items(id, cart_id FK, product_id FK, quantity,
           UNIQUE(cart_id, product_id))

wishlists(id, user_id FK, product_id FK, UNIQUE(user_id, product_id))

coupons(id, code UQ, discount_type[flat|pct], discount_value,
        min_order, expiry, usage_limit, used_count, is_active)

orders(id, user_id FK, address_id FK, subtotal_paise, discount_paise,
       gst_paise, shipping_paise, total_paise, coupon_id FK NULL,
       status[pending|paid|packed|shipped|delivered|cancelled],
       invoice_number UQ, created_at)

order_items(id, order_id FK, product_id FK, quantity,
            unit_price_paise, gst_rate_snapshot)

payments(id, order_id FK UQ, gateway[razorpay|phonepe],
         gateway_order_id, gateway_payment_id, signature,
         amount_paise, status, raw_response JSONB, created_at)

shipments(id, order_id FK UQ, awb_number, courier, tracking_url,
          shipped_at, delivered_at)

reviews(id, user_id FK, product_id FK, rating[1-5], comment,
        is_verified_purchase, created_at, UNIQUE(user_id, product_id))

otps(id, phone_or_email, code_hash, purpose, expires_at, consumed)

audit_logs(id, actor_id, action, entity, entity_id, diff JSONB, at)
```

**Indexes:** `products(category_id, is_active)`, `products(slug)`, `orders(user_id, created_at DESC)`, `reviews(product_id)`, full-text index on `products(name, description)`.

**Money rule:** Store everything in **paise (integer)**. Never floats.

---

## 5. Backend Layout

```
backend/app/
├── main.py                  # FastAPI app + router wiring
├── config.py                # pydantic-settings from .env
├── db/
│   ├── session.py           # async engine, get_db()
│   └── base.py              # declarative Base
├── models/                  # SQLAlchemy ORM classes
├── schemas/                 # Pydantic request/response
├── routes/
│   ├── auth.py, products.py, cart.py, orders.py,
│   ├── payments.py, shipping.py, admin.py, webhooks.py
├── services/                # BUSINESS LOGIC — never in routes
│   ├── auth_service.py
│   ├── cart_service.py
│   ├── order_service.py     # stock decrement inside txn
│   ├── payment_service.py   # razorpay signature verify
│   ├── shipping_service.py  # shiprocket wrapper
│   ├── invoice_service.py   # GST PDF generation
│   └── notification_service.py
├── middleware/              # auth, rate-limit, CORS, request-id
├── utils/                   # hashing, jwt, s3, pdf
└── alembic/                 # migrations
```

**Golden rule:** Routes → Services → Repositories → DB. Keep routes thin.

### API surface

| Group | Endpoints |
|---|---|
| Auth | `POST /register`, `POST /login`, `POST /refresh`, `POST /otp/send`, `POST /otp/verify`, `GET /profile` |
| Products | `GET /products`, `GET /products/{slug}`, `GET /categories` |
| Cart | `GET /cart`, `POST /cart/add`, `PATCH /cart/item/{id}`, `DELETE /cart/item/{id}` |
| Wishlist | `GET /wishlist`, `POST /wishlist/{product_id}`, `DELETE /wishlist/{product_id}` |
| Orders | `POST /orders/create`, `GET /orders`, `GET /orders/{id}`, `GET /orders/{id}/invoice` |
| Payments | `POST /payments/create-order`, `POST /payments/verify`, `POST /webhooks/razorpay` |
| Reviews | `POST /reviews`, `GET /products/{id}/reviews` |
| Admin | `POST/PUT/DELETE /admin/products`, `GET /admin/orders`, `PATCH /admin/orders/{id}/status`, `GET /admin/analytics`, `POST /admin/coupons` |

---

## 6. Frontend Layout

```
frontend/app/
├── (shop)/
│   ├── page.tsx             # Home
│   ├── products/page.tsx    # Listing + filters
│   ├── products/[slug]/page.tsx
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── orders/page.tsx
│   └── orders/[id]/page.tsx
├── (auth)/
│   ├── login/, register/, verify-otp/
├── (admin)/
│   ├── dashboard/, products/, orders/, coupons/, analytics/
└── layout.tsx

components/   # Navbar, ProductCard, CartItem, CheckoutForm, AdminTable
lib/api.ts    # axios instance + interceptors
lib/auth.ts   # token storage + refresh
store/cartStore.ts, store/wishlistStore.ts
```

Admin lives under the same Next.js app, gated by role check in middleware.

---

## 7. Critical Flows

### Checkout → Payment → Order (atomic)

1. Client calls `POST /orders/create` with cart + address + coupon
2. Backend: validate stock, compute totals (subtotal + GST + shipping – discount), create `orders` row (`status=pending`), **reserve stock in same txn**
3. Backend calls Razorpay `orders.create`, returns `razorpay_order_id` to FE
4. FE opens Razorpay checkout widget
5. On success, FE sends `razorpay_payment_id + signature` to `POST /payments/verify`
6. Backend **verifies HMAC signature** → on success, mark order `paid`, insert `payments` row, trigger Shiprocket, generate GST invoice PDF, send email
7. Also handle Razorpay **webhook** as a safety net (idempotent via `gateway_payment_id` UNIQUE)

### Stock integrity
Use `SELECT ... FOR UPDATE` on product rows inside the checkout transaction. No stock decrement outside a transaction.

### Idempotency
Every `POST /orders/create` carries an `Idempotency-Key` header; backend caches response for 24h.

### Shipping
On `paid` → call Shiprocket create-order → receive AWB → store in `shipments` → expose tracking URL in user's order page.

---

## 8. Auth Strategy

- **Phase 1:** Email + password → bcrypt → JWT access (15 min) + refresh (7 days, httpOnly cookie)
- **Phase 2:** Phone OTP via MSG91 for signup + login fallback
- **Phase 3:** Google OAuth (optional)
- Admin role flag on `users.role`; admin routes protected by dependency `require_admin()`

---

## 9. GST / Compliance

- Store `gst_rate` + `hsn_code` per product
- At order time, snapshot GST rate into `order_items`
- Invoice PDF via WeasyPrint: seller GSTIN, buyer, HSN, CGST/SGST/IGST split (intra vs inter-state by pincode), sequential invoice number
- Store invoice PDF in S3, link on order
- Data privacy: encrypted at rest (Neon default), TLS in transit, no card data ever touches our servers (Razorpay-hosted checkout)

---

## 10. Phased Execution (12 weeks)

| Week | Deliverable |
|---|---|
| W1 | Neon + FastAPI skeleton + Alembic + Users/Products models + auth (email/pw + JWT) |
| W2 | Product CRUD (admin) + S3 image upload + public product listing/detail API |
| W3 | Next.js scaffold + home/listing/detail pages + login/register |
| W4 | Cart (server-synced) + wishlist + filters/search |
| W5 | Checkout UI + address management + coupon apply |
| W6 | Razorpay integration (create order + verify + webhook) + orders list |
| W7 | GST invoice generation + email notifications |
| W8 | Shiprocket integration + tracking UI |
| W9 | Admin dashboard (products, orders, status updates) |
| W10 | Reviews + ratings + analytics (orders/day, revenue, top products) |
| W11 | Error tracking (Sentry), rate limiting, security pass |
| W12 | Deploy to Vercel + Render + Neon, domain, go-live |

---

## 11. Known Failure Points (pre-mitigated)

| Risk | Mitigation |
|---|---|
| Razorpay signature mismatch | Verify with `hmac_sha256(order_id\|payment_id, secret)` server-side only |
| Duplicate orders | Idempotency-Key + UNIQUE on `gateway_payment_id` |
| Stock oversell | Row-level lock inside transaction |
| Neon cold start | Accept for MVP; add keep-alive ping cron later |
| Slow product search | Postgres GIN index + pg_trgm; upgrade to Meilisearch at scale |
| Image hotlinking cost | CloudFront in front of S3 |
| Payment retries | Webhook handler is idempotent on `gateway_payment_id` |
| Shiprocket API flakiness | Queue the call; retry with exponential backoff |

---

## 12. Scaling Path (post-MVP)

- Redis: cart cache, rate-limit buckets, OTP store
- Celery + Redis queue: emails, Shiprocket calls, invoice generation
- Meilisearch: product search at >10k SKUs
- CloudFront / Cloudflare CDN: image + static delivery
- Neon read replica: analytics queries
- Flutter / React Native app reusing same REST APIs

---

## 13. Dev Workflow

- Git flow: `main` (prod) → `dev` → feature branches
- Local: `docker-compose` with Postgres (mirrors Neon schema)
- Tooling: Postman collection, Neon SQL editor, Sentry
- Tests: pytest (services) + Playwright (E2E checkout smoke)
- CI: GitHub Actions → lint + tests + migration dry-run on every PR

---

## 14. Immediate Next Step

Start with:

1. Create Neon project (India region) → copy connection string to `.env`
2. Scaffold FastAPI project + folder structure
3. `alembic init` + first migration (users + products)
4. Implement `POST /register`, `POST /login`, `GET /products`
5. Deploy nothing yet — run locally and commit to Git

Everything else builds on this spine.

---

## 15. Reality Check

Right now the goal is **NOT** scaling, perfection, or a fancy UI.

The goal is: **working checkout → successful payment → order created → invoice emailed → shipment booked.**

If that flow works end-to-end, there is a real business. Everything else is polish.
