# 🚗 Instant Mechanic — Live Vehicle Service Operations Dashboard

An enterprise-grade, production-ready **Live Vehicle Service Operations Dashboard** built for **Instant Mechanic**. Designed for operations teams to monitor fleet mechanics, service dispatches, customer garage histories, and revenue metrics in real time.

---

## 🌟 Key Features

### 📊 1. Overview Control Panel
- **Real-Time Operational Metrics Cards**: Total Bookings, Today's Scheduled Bookings, Completed Jobs, Active In-Progress Dispatches, Pending Dispatch Queue (with urgency indicators), Available Mechanics, Total Lifetime Revenue ($), and Active Customer Base.
- **Live Event Ticker**: Subscribes to WebSockets to stream real-time booking status updates and mechanic assignment events.
- **Quick Action Dispatches**: One-click dispatch modal to schedule new vehicle service requests.

### 📈 2. Interactive Performance Analytics
- **Bookings Over Time**: Interactive Area Chart tracking daily volume trends and completion rates.
- **Revenue Growth**: Bar Chart tracking daily and monthly financial revenue.
- **Status Distribution**: Donut/Pie Chart illustrating the breakdown of pending, assigned, en route, in-progress, completed, and cancelled jobs.
- **Service Category Performance**: Horizontal Bar Chart displaying performance across Oil Change, Brake Repair, Diagnostics, AC Service, Tyres, etc.
- **Top Mechanics Leaderboard**: Top-ranked fleet mechanics by completed jobs, revenue generated, and customer ratings.

### 📅 3. Bookings Management
- **Full Operational Data Table**: Paginated display of 520+ seeded bookings.
- **Search & Filters**: Instant search by Booking ID, customer name, vehicle plate, or service required. Filter by Status or Category.
- **Sorting & CSV Export**: Sort by scheduled date or amount. Export filtered results as downloadable `.csv` files.
- **Interactive Actions**: View full booking details, status history timeline, assign available mechanics, or update status.

### 🔧 4. Fleet Mechanics & 2D Radar
- **Grid View**: Mechanic profiles displaying status (Available, Busy, Offline), jobs completed, experience, ratings, certifications, and active dispatch assignment.
- **2D GPS Fleet Radar**: Interactive visual radar displaying real-time GPS locations and status pins for 25 fleet mechanics.
- **One-Click Status Toggle**: Toggle mechanic availability directly from the UI with real-time WebSocket broadcast.

### 👥 5. Customer Directory
- **Customer Garage Profiles**: List of 55 registered customers with vehicle garage details (Make, Model, Year, License Plate).
- **Membership Tiers**: Color-coded tier badges (Platinum 💎, Gold 🥇, Silver 🥈, Bronze 🥉) based on lifetime spend.

### 🔌 6. Live WebSockets & Real-Time Engine
- Built with **Socket.IO** for instantaneous bi-directional communication.
- Live notifications toast for real-time dispatches.
- "Simulate Live Event" button for testing status state transitions (`Pending → Assigned → On The Way → In Progress → Completed`).

### 🔒 7. Role-Based Access Control & Auth
- JWT Authentication with role-based permissions (`admin`, `operations`, `viewer`).
- Quick 1-Click Demo Login accounts provided in the UI modal.

---

## 🛠️ Tech Stack

### **Frontend**
- **Framework**: React 19 + Vite 8
- **Styling**: Tailwind CSS + Custom Glassmorphism Design System
- **Icons**: Lucide React
- **Charts**: Recharts
- **Real-Time Client**: Socket.IO Client 4.6

### **Backend**
- **Server**: Node.js + Express
- **Real-Time Engine**: Socket.IO Server
- **Database**: MongoDB / Mongoose (with automatic MongoMemoryServer fallback for zero-config local execution)
- **API Documentation**: Swagger UI Express (`/api/docs`)
- **Security & Performance**: Helmet, Rate Limiting (`express-rate-limit`), Compression, CORS

---

## 🏗️ Architecture

```
                               ┌───────────────────────────┐
                               │  Vite React 19 Frontend   │
                               │  (Tailwind, Recharts, UI) │
                               └─────────────┬─────────────┘
                                             │
                       HTTP REST (JWT)       │       WebSocket (Socket.IO)
                       /api/bookings         │       booking:statusChanged
                       /api/mechanics        │       mechanic:locationChanged
                                             ▼
                               ┌───────────────────────────┐
                               │     Express Node API      │
                               │   Server & Socket.IO      │
                               └─────────────┬─────────────┘
                                             │
                                             ▼
                               ┌───────────────────────────┐
                               │     MongoDB / Mongoose    │
                               │  (520+ Bookings, 55 Cust, │
                               │     25 Mechanics, Users)  │
                               └───────────────────────────┘
```

---

## 🚀 Quick Local Setup Instructions

### Prerequisites
- **Node.js**: v18+ installed

### 1. Clone & Set Up Backend

```bash
cd backend
npm install
npm run dev
```

*Note: The backend will automatically detect if MongoDB is installed locally orAtlas URI. If not provided, it seamlessly launches `MongoMemoryServer` and seeds 520+ bookings, 55 customers, 25 mechanics, and admin accounts automatically.*

- **Backend REST API**: `http://localhost:5000/api`
- **Swagger Documentation**: `http://localhost:5000/api/docs`
- **Health Check**: `http://localhost:5000/api/health`

### 2. Set Up Frontend

Open a new terminal window:

```bash
cd frontend
npm install
npm run dev
```

- **Frontend Application**: `http://localhost:5173`

---

## 🔑 Demo Credentials

| Role | Email | Password | Permissions |
|---|---|---|---|
| **Admin** 👑 | `admin@instantmechanic.com` | `admin123` | Full Access & Dispatch |
| **Operations** ⚙️ | `ops@instantmechanic.com` | `ops123` | Assign Mechanics & Update Status |
| **Viewer** 👁️ | `viewer@instantmechanic.com` | `viewer123` | Read-only Operations Monitoring |

---

## 📚 API Endpoints Summary

- **Auth**: `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`
- **Dashboard**: `GET /api/dashboard` (Stats summary)
- **Bookings**: `GET /api/bookings`, `GET /api/bookings/:id`, `POST /api/bookings`, `PATCH /api/bookings/:id/status`, `PATCH /api/bookings/:id/assign`
- **Mechanics**: `GET /api/mechanics`, `GET /api/mechanics/:id`, `PATCH /api/mechanics/:id/status`
- **Customers**: `GET /api/customers`, `GET /api/customers/:id`
- **Analytics**: `GET /api/analytics/bookings-over-time`, `GET /api/analytics/revenue-over-time`, `GET /api/analytics/booking-status`, `GET /api/analytics/service-breakdown`, `GET /api/analytics/top-mechanics`

---

## 🤖 AI Usage Declaration

- **AI Tools Used**: Antigravity AI Assistant (powered by Google DeepMind Gemini 3.6 Flash High).
- **Tasks Performed with AI**:
  - Full-stack project structure setup (Backend routes, Mongoose models, Express middleware, Socket.IO handlers).
  - Seed dataset generation (520+ realistic bookings, 55 customers, 25 mechanics with Australian addresses and vehicle specs).
  - Frontend UI design & component assembly with Tailwind CSS glassmorphism, Recharts visualization, and real-time Socket.IO event listeners.
- **Custom Logic & Enhancements**:
  - Engineered zero-config `MongoMemoryServer` fallback connector so the app runs out-of-the-box without requiring local MongoDB configuration.
  - Custom 2D GPS Fleet Radar component for mechanic tracking.
