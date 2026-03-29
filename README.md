# Drone QR Tracking System 🚁

An enterprise-grade system designed for Unmanned Aerial Vehicles (UAVs) manufacturing compliance, pilot tracking, incident management, and automated operational logging. Features an intuitive dashboard and secure backend APIs for seamlessly creating, managing, and tracking drone fleets with custom QR code integration.

## 🌟 Key Features

*   **Bulk QR Code Generation**: Automatically dynamically generate custom QR codes that uniquely identify drones and securely link them to frontend dashboards.
*   **Enterprise Analytics Dashboard**: View robust compliance metrics, live drone status, incident reports, and an overview of active remote pilots.
*   **Complete Manufacturing Workflow**: A streamlined flow for registering DGCA-compliant UAVs from production to deployment.
*   **Flight Permissions Engine**: Handles complete 180-day flight permissions along with robust RBAC (Role-Based Access Control) verifications.
*   **Meticulous Incident Management**: Quickly log anomalies or issues, track root causes, and provide corrective resolutions across different severities.
*   **Role-Based Dashboards**: Fine-grained dashboards restricted by user roles (e.g., Quality Manager, General Manager, Manufacturer).

## 🛠 Tech Stack

**Frontend:**
*   React (Vite)
*   Tailwind CSS (Styling)
*   Recharts (Charts & Data Visualizations)
*   Axios (API Clients)

**Backend:**
*   Node.js & Express
*   PostgreSQL (Primary Database)
*   JWT & bcrypt (Authentication and Security)
*   `qrcode` library (For PNG QR Code Generation)

## 🏗️ Project Structure

```text
drone-qr-system/
├── backend/                  # Express server & APIs
│   ├── src/
│   │   ├── controllers/      # Route handlers
│   │   ├── routes/           # Express endpoints
│   │   ├── utils/            # Utilities (QR Generator, UID generator)
│   ├── scripts/              # Bulk QR and Database utilities
│   ├── seeds/                # Seed SQL files for mock dev data
│   ├── uploads/              # Generated QR code assets map here
│   └── package.json
├── frontend/                 # React UI app
│   ├── src/
│   │   ├── components/       # Reusable React components
│   │   ├── pages/            # View/dashboard layouts
│   │   ├── api/              # Axios configurations
│   └── package.json
├── README.md                 # Primary system documentation
├── IMPLEMENTATION_GUIDE.md   # Extensive API details & schemas
├── SUMMARY.md                # Component deliverables overview
└── VERIFICATION.md           # Step-by-step testing workflows
```

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v16.x or newer recommended)
*   [PostgreSQL](https://www.postgresql.org/) (Running on default port `5432`)

### 1. Database Setup
Ensure PostgreSQL is running on your machine. Create a new database in `psql` or `pgAdmin`:
```sql
CREATE DATABASE drone_qr_system;
```
*Note: Make sure your `frontend` and `backend` seeds are configured into the database following instructions via `./VERIFICATION.md` if needed.*

### 2. Backend Installation

Open a terminal to the `backend` folder:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory by copying the following template and updating with your database credentials:
```env
PORT=3000

DB_HOST=localhost
DB_USER=postgres
DB_PASS=your_db_password
DB_NAME=drone_qr_system

JWT_SECRET=supersecretkey
BASE_URL=http://localhost:3000

# Set this to your machine's current WiFi IP so QR codes work on phones in local network
FRONTEND_URL=http://localhost:5173 
```

Run the backend server:
```bash
npm start
```
*The backend should default onto http://localhost:3000.*

### 3. Frontend Installation

Open a new terminal window to the `frontend` folder:
```bash
cd frontend
npm install
```

Run the React development server:
```bash
npm run dev
```
*The UI will spin up locally on http://localhost:5173.*

## 🧪 Testing & Seeding Mock Data

To help populate your local development environment with tests and demo content:
```bash
# While in the backend directory
# Automatically generate QR Codes for the local dev db
node scripts/generateAllQRCodes.js

# Seed permissions and incidents via psql
psql -U postgres -d drone_qr_system -f seeds/seed_flight_permissions.sql
psql -U postgres -d drone_qr_system -f seeds/seed_incidents.sql
```

## 🔐 System Roles

The platform strictly locks specific actions behind authentication:
- **Superadmin**: Full application and data controls.
- **Compliance Manager**: Drone creation workflow, validation logic.
- **Auditor**: Can solely view compliance metrics, logs, matrices.
- **Staff/Others**: Read-only or basic privileges depending on hierarchy.

---
✈️ **Developed for enterprise-level UAV Operational & Management compliance.** For in-depth engineering breakdowns, view the `IMPLEMENTATION_GUIDE.md` and `SUMMARY.md`.
