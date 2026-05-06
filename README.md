# 🚀 Multi-Tenant AI Assistant (Debales AI Assignment)

A full-stack **Next.js application** showcasing a **multi-tenant AI assistant platform** with:

* 🔐 Role-based access control (Admin / Member)
* 🤖 Real AI integration with intelligent fallback system
* 🧩 Config-driven admin dashboard (MongoDB-powered)
* 🏢 Multi-tenant architecture (project-based isolation)

Built using **Next.js (App Router), TypeScript, MongoDB, Zod, and TanStack Query**.

---

## 🎯 Assignment Coverage

✔ Multi-tenant model
✔ Access control (server-side enforced)
✔ Layered API architecture
✔ AI-powered chat with integrations
✔ Config-driven admin dashboard (core requirement)
✔ Clean UI/UX with loading & error states

---

## 🏗️ Architecture (5-Layer System)

```
UI (React Components)
   ↓
React Query (Data Fetching)
   ↓
Route Handlers (Next.js API)
   ↓
Services Layer (Business Logic)
   ↓
Access Layer (Authorization Rules)
```

---

## 🔐 Role-Based Access Control

* **Admin**

  * Full project access
  * Admin dashboard access
* **Member**

  * Chat-only access

✔ All checks enforced on the **server-side**

---

## 🤖 AI Integration (With Smart Fallback)

```
User → ChatService
        ↓
   Groq API (Primary)
        ↓ (fallback)
   HuggingFace API
        ↓ (fallback)
   Mock Response (Always works)
```

✔ Works even without API keys
✔ Handles rate limits and failures gracefully

---

## 🔌 Integration Simulation

Each product instance supports:

* 🛒 Shopify (orders data)
* 👥 CRM (leads data)

AI responses dynamically adapt based on enabled integrations.

---

## 🧩 Config-Driven Admin Dashboard (CORE FEATURE)

The admin dashboard UI is **fully controlled by MongoDB configuration**.

### Flow:

1. Fetch config from `/api/projects/[slug]/dashboard/config`
2. Read `layout` array from MongoDB
3. Render UI dynamically

### Example Config:

```json
[
  { "type": "heading", "title": "Dashboard Title" },
  { "type": "stat", "label": "Users", "value": "10" },
  { "type": "list", "title": "Products", "items": [] }
]
```

### 🔥 Key Benefit:

> Edit MongoDB → Refresh → UI updates (NO code changes)

---

## 🏢 Multi-Tenant Data Model

```
Project (tenant)
├── ProductInstances
├── Users (ADMIN / MEMBER)
├── Conversations
│   └── Messages
├── DashboardConfig
├── Customers (CRM)
└── Orders (Shopify)
```

---

## 🚀 Quick Start

### Prerequisites

* Node.js 18+
* MongoDB (local or Atlas)

---

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```env
MONGODB_URI=mongodb://localhost:27017/debales-ai

GROQ_API_KEY=your_key
HF_API_KEY=your_key

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret
```

---

### 3. Seed Database

```bash
npm run seed
```

---

### 4. Run Development Server

```bash
npm run dev
```

Open → http://localhost:3000

---

## 👤 Demo Users

```
ADMIN:
admin@acme.com

MEMBER:
member@acme.com
```

---

## 📁 Project Structure

```
src/
├── app/
├── components/
├── lib/
│   ├── access/
│   ├── services/
│   ├── db/
│   └── validations/
└── scripts/
```

---

## 📊 Database Collections

* Projects
* Users
* ProductInstances
* Conversations
* DashboardConfigs
* Customers (CRM mock)
* Orders (Shopify mock)

---

## 🧪 Validation

Using **Zod** for input validation:

```ts
sendMessageSchema = {
  content: string.min(1)
}
```

---

## 🚀 Deployment

### Vercel

1. Push repo to GitHub
2. Import into Vercel
3. Add environment variables:

```
MONGODB_URI
GROQ_API_KEY
HF_API_KEY
NEXTAUTH_SECRET
```

4. Deploy 🚀

---

### Docker

```bash
docker build -t debales-ai .
docker run -p 3000:3000 -e MONGODB_URI=... debales-ai
```

---

## 🧪 Seeded Data

* Project: `acme-sales`
* 2 Users (Admin + Member)
* 2 Product Instances
* CRM + Shopify mock data
* Dashboard configuration

---

## ⚙️ Assumptions

* AI APIs are optional (fallback system ensures functionality)
* Shopify & CRM integrations are simulated
* Authentication is cookie-based (demo purpose)

---

## 🎥 Demo (Important for Evaluation)

To verify config-driven UI:

1. Open MongoDB
2. Modify `dashboardconfigs.layout`
3. Refresh `/project/acme-sales/admin`

✔ UI updates instantly without code changes

---

## 🏁 Conclusion

This project demonstrates:

* Scalable multi-tenant architecture
* Clean backend layering
* Real-world AI integration
* MongoDB-driven dynamic UI

---

✨ Built for Debales AI Full Stack Internship Assignment
