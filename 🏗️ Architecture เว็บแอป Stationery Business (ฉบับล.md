<img src="https://r2cdn.perplexity.ai/pplx-full-logo-primary-dark%402x.png" style="height:64px;margin-right:32px"/>

# 🏗️ Architecture เว็บแอป Stationery Business (ฉบับละเอียด)

สถาปัตยกรรมเว็บแอปสำหรับธุรกิจร้านเครื่องเขียน ควรออกแบบเป็น **Multi-Tier + Microservices** ที่ครอบคลุมทั้ง Storefront, Inventory, Order, Payment, และ Admin Dashboard[^1][^2]

***

## 🗺️ ภาพรวม (High-Level Architecture)

```
┌─────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                               │
│   Browser (SPA/PWA)  │  Mobile App (iOS/Android)  │  Admin Panel   │
└─────────────────────────────┬───────────────────────────────────────┘
                              │ HTTPS
┌─────────────────────────────▼───────────────────────────────────────┐
│                       CDN + Load Balancer                           │
│          (Cloudflare / AWS CloudFront + Nginx / AWS ALB)            │
└──────────┬──────────────────┬──────────────────────┬───────────────┘
           │                  │                       │
┌──────────▼──────┐  ┌────────▼────────┐  ┌──────────▼──────────────┐
│  API Gateway    │  │  Static Assets  │  │  WebSocket Gateway      │
│ (Kong / AWS GW) │  │    (CDN/S3)     │  │  (Real-time Notif.)     │
└──────────┬──────┘  └─────────────────┘  └──────────┬──────────────┘
           │                                          │
┌──────────▼──────────────────────────────────────────▼──────────────┐
│                    MICROSERVICES LAYER                              │
│  Auth │ Product │ Inventory │ Cart │ Order │ Payment │ Notification│
└──────────────────────────────────┬──────────────────────────────────┘
                                   │
┌──────────────────────────────────▼──────────────────────────────────┐
│               DATA LAYER (Polyglot Persistence)                     │
│   PostgreSQL │ Redis │ Elasticsearch │ MongoDB │ S3 (Media)         │
└─────────────────────────────────────────────────────────────────────┘
```


---

## 1️⃣ Client Layer (Frontend)

ฝั่ง Frontend แบ่งออกเป็น 3 Interface หลัก[^3]

### 🛍️ Customer Storefront (Next.js / React)

```
/frontend-store
├── /pages
│   ├── index.tsx              ← หน้าแรก / Featured Products
│   ├── /products
│   │   ├── index.tsx          ← รายการสินค้าทั้งหมด
│   │   ├── [slug].tsx         ← หน้า Product Detail
│   │   └── /category/[cat]   ← หมวดหมู่ (ปากกา, สมุด, ฯลฯ)
│   ├── /cart                  ← ตะกร้าสินค้า
│   ├── /checkout              ← ชำระเงิน
│   ├── /orders/[id]           ← ติดตามคำสั่งซื้อ
│   ├── /profile               ← ข้อมูลผู้ใช้
│   └── /wishlist              ← รายการที่อยากได้
├── /components
│   ├── /ui                    ← Button, Input, Modal (shadcn/ui)
│   ├── ProductCard.tsx
│   ├── CartDrawer.tsx
│   ├── SearchBar.tsx          ← Full-text search
│   └── FilterSidebar.tsx      ← กรองสินค้า
├── /hooks
│   ├── useCart.ts
│   ├── useAuth.ts
│   └── useProduct.ts
├── /services
│   ├── productService.ts
│   ├── orderService.ts
│   └── paymentService.ts
└── /store (Zustand / Redux)
    ├── cartSlice.ts
    ├── authSlice.ts
    └── uiSlice.ts
```


### 🔧 Admin Dashboard (React + Vite)

```
/frontend-admin
├── /pages
│   ├── Dashboard.tsx          ← ภาพรวม Revenue, Orders, Stock
│   ├── /products              ← จัดการสินค้า CRUD
│   ├── /inventory             ← จัดการสต็อก / แจ้งเตือนของหมด
│   ├── /orders                ← จัดการคำสั่งซื้อ
│   ├── /customers             ← ข้อมูลลูกค้า
│   ├── /promotions            ← โปรโมชัน / คูปอง
│   └── /reports               ← รายงานยอดขาย / Analytics
└── /components
    ├── DataTable.tsx           ← ตารางข้อมูล
    ├── StockAlertWidget.tsx    ← แจ้งเตือนสต็อกต่ำ
    └── SalesChart.tsx          ← กราฟยอดขาย
```


### 📱 Mobile App (React Native / Flutter)

- รองรับ iOS \& Android ด้วย codebase เดียว
- ใช้ Push Notification ผ่าน FCM (Firebase Cloud Messaging)[^1]

***

## 2️⃣ API Gateway \& Load Balancer Layer

**API Gateway** ทำหน้าที่เป็น Single Entry Point ของระบบ[^2]


| Component | เครื่องมือแนะนำ | หน้าที่ |
| :-- | :-- | :-- |
| Load Balancer | Nginx / AWS ALB | กระจาย Traffic |
| API Gateway | Kong / AWS API Gateway | Rate Limiting, Auth, Routing |
| CDN | Cloudflare / CloudFront | Cache Static Assets, DDoS Protection |
| WebSocket | Socket.io / AWS API GW WS | Real-time Order Status |

**ตัวอย่าง Kong Route Config:**

```yaml
routes:
  - name: product-service
    paths: ["/api/v1/products"]
    service: product-svc
  - name: order-service
    paths: ["/api/v1/orders"]
    service: order-svc
    plugins:
      - name: jwt        ← ต้อง Login ก่อน
      - name: rate-limiting
        config:
          minute: 100
```


***

## 3️⃣ Microservices Layer (Backend)

แบ่งเป็น **7 Microservices** หลัก แต่ละตัวมี Database เป็นของตัวเอง[^2][^4]

### 🔐 Auth Service (Node.js / Express)

```
auth-service/
├── controllers/
│   ├── authController.js       ← register, login, logout
│   └── oauthController.js      ← Google, Facebook OAuth
├── middlewares/
│   └── jwtMiddleware.js        ← Verify JWT Token
├── models/
│   └── User.js                 ← email, password_hash, role
├── services/
│   ├── tokenService.js         ← JWT + Refresh Token
│   └── emailService.js         ← OTP, Email Verify
└── routes/
    └── authRoutes.js

API Endpoints:
POST /auth/register
POST /auth/login
POST /auth/logout
POST /auth/refresh-token
POST /auth/forgot-password
GET  /auth/oauth/google
```


### 📦 Product Service (Node.js / FastAPI)

```
product-service/
├── controllers/
│   ├── productController.js
│   └── categoryController.js
├── models/
│   ├── Product.js
│   │   ├── id, name, slug, description
│   │   ├── price, sale_price, cost_price
│   │   ├── category_id, brand
│   │   ├── images[], tags[], attributes{}
│   │   └── is_active, created_at
│   └── Category.js
├── services/
│   ├── searchService.js        ← Elasticsearch integration
│   └── imageService.js         ← Upload to S3
└── routes/
    └── productRoutes.js

API Endpoints:
GET    /products               ← รายการสินค้า (pagination, filter)
GET    /products/:slug         ← รายละเอียดสินค้า
POST   /products               ← เพิ่มสินค้า (Admin)
PUT    /products/:id           ← แก้ไขสินค้า (Admin)
DELETE /products/:id           ← ลบสินค้า (Admin)
GET    /products/search?q=     ← ค้นหา
GET    /categories             ← หมวดหมู่ทั้งหมด
```


### 🏪 Inventory Service (Python / FastAPI)

```
inventory-service/
├── models/
│   ├── Stock.py
│   │   ├── product_id, sku
│   │   ├── quantity_on_hand
│   │   ├── quantity_reserved
│   │   ├── reorder_level      ← ระดับที่ต้องสั่งเพิ่ม
│   │   └── warehouse_location
│   └── StockMovement.py       ← Log การเปลี่ยนแปลง
├── services/
│   ├── stockService.py
│   └── alertService.py        ← แจ้งเตือนสต็อกต่ำ
└── events/
    └── stockReservedEvent.py  ← Publish เมื่อ reserve stock

API Endpoints:
GET    /inventory/:product_id  ← ดูสต็อก
PUT    /inventory/reserve      ← จอง stock เมื่อ add to cart
PUT    /inventory/release      ← คืน stock เมื่อ cancel
PUT    /inventory/deduct       ← ตัด stock เมื่อ order complete
POST   /inventory/restock      ← เติม stock
GET    /inventory/low-stock    ← สินค้าใกล้หมด
```


### 🛒 Cart Service (Node.js + Redis)

```
cart-service/
├── services/
│   └── cartService.js
│       ├── addItem(userId, productId, qty)
│       ├── removeItem(userId, productId)
│       ├── updateQty(userId, productId, qty)
│       ├── applyPromoCode(userId, code)
│       └── checkout(userId)
└── models/
    └── Cart (Redis Hash)
        Key: "cart:{userId}"
        Fields: {
          items: [{product_id, qty, price, snapshot}],
          promo_code: "SAVE10",
          subtotal: 450.00,
          discount: 45.00,
          total: 405.00
        }
        TTL: 7 days
```


### 📋 Order Service (Node.js / Go)

```
order-service/
├── models/
│   ├── Order.js
│   │   ├── id, order_number (e.g. ORD-2026-00123)
│   │   ├── user_id, status
│   │   ├── items[], shipping_address{}
│   │   ├── payment_status, payment_method
│   │   └── subtotal, shipping_fee, discount, total
│   └── OrderStatus Enum:
│       PENDING → CONFIRMED → PROCESSING
│       → SHIPPED → DELIVERED → CANCELLED
├── sagas/
│   └── createOrderSaga.js     ← Saga Pattern
│       1. Reserve Inventory
│       2. Create Payment Intent
│       3. Confirm Order
│       (Compensating: Release Inventory if fail)
└── events/
    ├── orderCreatedEvent.js
    ├── orderShippedEvent.js
    └── orderCancelledEvent.js
```


### 💳 Payment Service (Node.js)

```
payment-service/
├── providers/
│   ├── stripeProvider.js      ← Credit/Debit Card
│   ├── omiseProvider.js       ← PromptPay, Thai Banks
│   ├── truemoneyProvider.js   ← TrueMoney Wallet
│   └── codProvider.js         ← Cash on Delivery
├── models/
│   ├── Payment.js
│   │   ├── order_id, amount, currency (THB)
│   │   ├── provider, status
│   │   ├── transaction_id, slip_url
│   │   └── created_at, paid_at
│   └── Refund.js
└── webhooks/
    ├── stripeWebhook.js       ← รับ callback จาก Stripe
    └── omiseWebhook.js        ← รับ callback จาก Omise

API Endpoints:
POST /payments/intent          ← สร้าง Payment Intent
POST /payments/confirm         ← ยืนยันการชำระ
POST /payments/refund/:id      ← คืนเงิน
GET  /payments/slip/upload     ← อัปโหลดสลิปโอน
```


### 🔔 Notification Service (Node.js + Bull Queue)

```
notification-service/
├── channels/
│   ├── emailChannel.js        ← Nodemailer / SendGrid
│   ├── smsChannel.js          ← Twilio / dtac API
│   └── pushChannel.js         ← FCM Firebase
├── templates/
│   ├── order-confirmed.html
│   ├── order-shipped.html
│   ├── payment-received.html
│   └── low-stock-alert.html   ← แจ้ง Admin
└── queues/
    └── notificationQueue.js   ← Bull + Redis Queue
```


***

## 4️⃣ Event Bus / Message Broker

ใช้ **Event-Driven Architecture** เพื่อให้ Microservices สื่อสารกันแบบ Async[^4]

```
                    ┌─────────────────────────┐
                    │   Message Broker        │
                    │  (RabbitMQ / Kafka)     │
                    └──────────┬──────────────┘
                               │
    ┌──────────────────────────┼──────────────────────────┐
    │                          │                          │
    ▼                          ▼                          ▼
Order Service          Inventory Service        Notification Service
(Publisher)            (Subscriber)             (Subscriber)

Topics / Queues:
- order.created        → inventory.reserve, notification.send
- order.confirmed      → notification.send_email
- order.shipped        → notification.send_sms
- inventory.low_stock  → notification.alert_admin
- payment.completed    → order.confirm
```


***

## 5️⃣ Data Layer (Polyglot Persistence)

แต่ละ Service ใช้ Database ที่เหมาะกับงาน[^2]


| Service | Database | เหตุผล |
| :-- | :-- | :-- |
| Auth | **PostgreSQL** | Relational, ACID Transactions |
| Product | **PostgreSQL** | Structured product data |
| Product Search | **Elasticsearch** | Full-text search, filter |
| Inventory | **PostgreSQL** | Transactions สำคัญมาก |
| Cart | **Redis** | Speed สูง, TTL, Session |
| Order | **PostgreSQL** | Transaction \& Audit trail |
| Payment | **PostgreSQL** | Financial records |
| Notification | **MongoDB** | Flexible log schema |
| Media/Images | **AWS S3 / MinIO** | Object storage |
| Analytics | **ClickHouse / BigQuery** | OLAP Queries |

### Database Schema ตัวอย่าง (PostgreSQL)

```sql
-- Products Table
CREATE TABLE products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(255) NOT NULL,
  slug        VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  sku         VARCHAR(100) UNIQUE,
  price       DECIMAL(10,2) NOT NULL,
  sale_price  DECIMAL(10,2),
  category_id UUID REFERENCES categories(id),
  brand       VARCHAR(100),
  is_active   BOOLEAN DEFAULT true,
  created_at  TIMESTAMP DEFAULT NOW(),
  updated_at  TIMESTAMP DEFAULT NOW()
);

-- Orders Table
CREATE TABLE orders (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number   VARCHAR(50) UNIQUE NOT NULL,
  user_id        UUID REFERENCES users(id),
  status         order_status_enum DEFAULT 'PENDING',
  subtotal       DECIMAL(10,2),
  shipping_fee   DECIMAL(10,2) DEFAULT 0,
  discount       DECIMAL(10,2) DEFAULT 0,
  total          DECIMAL(10,2),
  created_at     TIMESTAMP DEFAULT NOW()
);

-- Inventory Table
CREATE TABLE inventory (
  id                UUID PRIMARY KEY,
  product_id        UUID REFERENCES products(id),
  qty_on_hand       INTEGER NOT NULL DEFAULT 0,
  qty_reserved      INTEGER NOT NULL DEFAULT 0,
  qty_available     INTEGER GENERATED ALWAYS AS
                    (qty_on_hand - qty_reserved) STORED,
  reorder_level     INTEGER DEFAULT 10,
  updated_at        TIMESTAMP DEFAULT NOW()
);
```


***

## 6️⃣ Infrastructure \& DevOps Layer

สถาปัตยกรรม Deployment ใช้แนวคิด Cloud-Native[^1]

```
┌─────────────────────────────────────────────────────┐
│               Kubernetes Cluster (EKS / GKE)         │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────────────────┐ │
│  │  Pod:    │ │  Pod:    │ │  Pod:                │ │
│  │  Auth    │ │ Product  │ │  Order + Payment     │ │
│  │  x2      │ │  x3      │ │  x2                  │ │
│  └──────────┘ └──────────┘ └──────────────────────┘ │
│                                                      │
│  ┌──────────────────┐  ┌──────────────────────────┐  │
│  │  Persistent Vol  │  │  Config Maps / Secrets   │  │
│  │  (PostgreSQL)    │  │  (API Keys, JWT Secret)  │  │
│  └──────────────────┘  └──────────────────────────┘  │
└─────────────────────────────────────────────────────┘

CI/CD Pipeline (GitHub Actions):
Code Push → Lint → Unit Test → Build Docker → 
Push to ECR → Deploy to K8s (Rolling Update)

Monitoring Stack:
- Prometheus + Grafana    ← Metrics
- ELK Stack               ← Logs (Elasticsearch, Logstash, Kibana)
- Jaeger / Zipkin         ← Distributed Tracing
- Uptime Robot            ← Uptime Monitoring
```


***

## 7️⃣ Security Architecture

ความปลอดภัยถูกออกแบบให้ครบทุก Layer (Defense in Depth)[^1][^5]

```
Layer 1 - Network:
├── WAF (Web Application Firewall) - Cloudflare
├── DDoS Protection
└── VPC / Private Subnet สำหรับ DB

Layer 2 - API:
├── JWT Authentication (Access Token 15min + Refresh Token 7d)
├── OAuth2.0 (Google / Facebook Login)
├── Rate Limiting (100 req/min per user)
└── CORS Policy

Layer 3 - Application:
├── Input Validation / Sanitization
├── SQL Injection Prevention (ORM / Parameterized Query)
├── XSS Prevention (Content Security Policy)
├── CSRF Token
└── Role-Based Access Control (RBAC):
    Roles: CUSTOMER | STAFF | MANAGER | ADMIN

Layer 4 - Data:
├── Encryption at Rest (AES-256)
├── Encryption in Transit (TLS 1.3)
├── Password Hashing (bcrypt, salt rounds=12)
└── PCI DSS Compliance สำหรับ Payment data
```


***

## 8️⃣ สรุป Tech Stack

| Layer | เทคโนโลยีแนะนำ |
| :-- | :-- |
| **Frontend** | Next.js 14, React, TypeScript, Tailwind CSS, Zustand |
| **Mobile** | React Native / Flutter |
| **Backend** | Node.js (Express/Fastify), Python (FastAPI) |
| **API Gateway** | Kong / AWS API Gateway |
| **Message Broker** | RabbitMQ / Apache Kafka |
| **Databases** | PostgreSQL, Redis, Elasticsearch, MongoDB |
| **File Storage** | AWS S3 / MinIO |
| **Containerization** | Docker + Kubernetes |
| **CI/CD** | GitHub Actions |
| **Monitoring** | Prometheus, Grafana, ELK Stack |
| **Cloud** | AWS / GCP / Azure |
| **Payment (TH)** | Omise (PromptPay), TrueMoney |

Architecture นี้ออกแบบให้ **Scalable** รองรับการขยายจาก Small Shop ไปสู่ Multi-Branch ได้ โดยใช้หลัก Microservices ทำให้แต่ละส่วนพัฒนา, ทดสอบ, และ Deploy ได้อิสระจากกัน[^2][^4]
<span style="display:none">[^10][^11][^12][^13][^14][^15][^6][^7][^8][^9]</span>

<div align="center">⁂</div>

[^1]: https://www.itrobes.com/e-commerce-architecture/

[^2]: https://strapi.io/blog/ecommerce-microservices-architecture-benefits-guide

[^3]: https://www.happysoftth.com/พัฒนา-web-app-ด้วยแนวคิด-component-based-architecture/

[^4]: https://itcgroup.io/our-blogs/microservices-architecture-trends-best-practices-in-2025/

[^5]: https://asperbrothers.com/blog/web-application-architecture/

[^6]: https://www.borntodev.com/2022/08/26/รู้จัก-information-architecture/

[^7]: https://raksit31667.github.io/architecture-for-everyone

[^8]: https://www.youtube.com/watch?v=v4XP36ORJMw

[^9]: https://chumpolm.files.wordpress.com/2018/10/chapter07.pdf

[^10]: https://dev.to/ernest_litsa_6cbeed4e5669/how-to-structure-a-full-stack-app-without-making-a-complete-mess-3apf

[^11]: https://web.dev/learn/pwa/architecture?hl=th

[^12]: https://www.scribd.com/presentation/856759115/DevXeroxStationary-Presentation

[^13]: https://github.com/AHB99/cmp416-final-project-stationary-shop-website

[^14]: https://libdoc.dpu.ac.th/thesis/Setthapong.Kat.pdf

[^15]: https://journal.lembagakita.org/ijsecs/article/view/3887

