# Quick Reference Guide - Enterprise Phase

## 🚀 Quick Start

### Backend
```bash
cd backend
npm install
npm start
# Runs on http://localhost:3500
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 📋 Available Endpoints

### Drone Management
```
POST   /api/drones                    Create new drone (superadmin, compliance_manager)
GET    /api/drones                    List all drones (paginated)
PUT    /api/drones/:id/assign-pilot   Assign pilot to drone
PUT    /api/drones/:id/verify         Verify drone compliance
GET    /api/drones/:id/qr             Download QR code
DELETE /api/drones/:id                Soft delete drone
```

### Analytics
```
GET    /api/dashboard/analytics       Get all analytics metrics
GET    /api/dashboard/compliance      Get compliance breakdown
```

---

## 🎯 Common Tasks

### Generate QR Codes for Existing Drones
```bash
cd backend
node scripts/generateAllQRCodes.js
```

### Seed Demo Data

**Flight Permissions (180 days)**
```bash
psql -U postgres -d drone_compliance -f backend/seeds/seed_flight_permissions.sql
```

**Sample Incidents**
```bash
psql -U postgres -d drone_compliance -f backend/seeds/seed_incidents.sql
```

### Create a New Drone (cURL)
```bash
curl -X POST http://localhost:3500/api/drones \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "model_name": "QUADX-V2",
    "manufacture_date": "2025-02-25",
    "uin": "ABC123XYZ",
    "pilot_id": 1
  }'
```

### Get Analytics Dashboard Data (cURL)
```bash
curl -X GET http://localhost:3500/api/dashboard/analytics \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🎨 UI Features

### Dashboard Page
- Visit: `http://localhost:5173/admin/dashboard`
- Shows real-time metrics
- 6 metric cards with key statistics
- Compliance pie chart
- Incident severity bar chart
- Recent incidents table (last 7 days)
- Dark enterprise theme

---

## 📊 Metrics Provided

### Drone Metrics
- Total Drones
- Active Drones
- Verified Compliance Count
- Pending Compliance Count
- Rejected Compliance Count

### Incident Metrics
- Total Incidents
- Open Incidents
- Resolved Incidents
- Closed Incidents
- By Severity (Low/Medium/High)

### Pilot Metrics
- Total Active Pilots

---

## 🔐 Role-Based Access

| Endpoint | superadmin | compliance_manager | quality_manager | auditor | support_staff |
|----------|-----------|-------------------|-----------------|---------|---------------|
| POST /drones | ✅ | ✅ | ❌ | ❌ | ❌ |
| GET /drones | ✅ | ✅ | ✅ | ✅ | ✅ |
| PUT /drones/:id/verify | ✅ | ✅ | ❌ | ❌ | ❌ |
| GET /dashboard/analytics | ✅ | ✅ | ✅ | ✅ | ✅ |
| GET /dashboard/compliance | ✅ | ✅ | ❌ | ✅ | ❌ |

---

## 🔄 UID Format

**Format**: `IN-{MODEL}-{YEAR}-{RANDOMHEX}`

**Examples**:
- `IN-QUADX-V2-2025-A3F2C5B1`
- `IN-WINGBOT-2025-C7D9E1F3`
- `IN-HEXACOPTER-2025-B1D4E7F9`

---

## 📁 Key Files

### Backend
- `backend/scripts/generateAllQRCodes.js` - Bulk QR generation
- `backend/seeds/seed_*.sql` - Demo data seeding
- `backend/src/controllers/droneController.js` - Drone logic
- `backend/src/controllers/dashboardController.js` - Analytics logic
- `backend/src/routes/dashboardRoutes.js` - Analytics endpoints

### Frontend
- `frontend/src/pages/Dashboard.jsx` - Analytics dashboard UI
- `frontend/package.json` - Added Recharts dependency

---

## 🧪 Test Data

After seeding, you'll have:
- **50 Demo Incidents** with varied severity/status
- **Flight Permissions** for all active drones (180-day valid)
- Ready for analytics dashboard testing

---

## 🔍 Troubleshooting

### QR Generation Script Fails
```
Error: Cannot find module 'qrcode'
→ Run: npm install qrcode
```

### Dashboard API Returns 401
```
Error: "Access token required"
→ Ensure you're logged in and token is in localStorage
```

### Analytics Show Zero Data
```
→ Ensure you've run the seed scripts
→ Check that drones exist (GET /api/drones)
```

### Charts Not Rendering
```
→ Ensure Recharts is installed: npm install recharts
→ Restart development server: npm run dev
```

---

## 📈 Performance Tips

1. **Bulk Operations**: Generating QR for 1000+ drones takes 2-5 minutes
2. **Analytics Queries**: Optimized with database indexes
3. **Dashboard Charts**: Automatically optimized by Recharts
4. **API Response**: Typical analytics response < 200ms

---

## 📞 Support

For issues or questions:
1. Check IMPLEMENTATION_GUIDE.md for detailed documentation
2. Review API response error messages
3. Check backend logs for more details
4. Verify database connections and schema

---

**Version**: 1.0.0
**Last Updated**: February 25, 2025
