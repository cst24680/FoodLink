# Food Link – Implementation Summary

All 10 functional modules have been implemented as specified.

---

## 1. User Authentication & Authorization

- **JWT**: Token-based auth using `jsonwebtoken`; token stored in `Authorization: Bearer <token>`.
- **Passwords**: Hashed with `bcrypt` on register; plain-text passwords migrated to hash on first login.
- **Roles**: Donor, Receiver (NGO), Volunteer, Admin with role-based dashboards and `authorize()` middleware.
- **Approval**: New users are created with `is_active = 0`; admin approves via User Management or NGO Approvals.

**Backend**: `authController.js` (register/login with bcrypt + JWT), `authMiddleware.js` (JWT verify), `roleMiddleware.js`.  
**Frontend**: `AuthContext`, ProtectedRoute by role, login/register pages.

---

## 2. Donor Food Posting & Management

- **Post fields**: Food type, quantity, expiry time, pickup location (map), delivery location (map), photo, notes.
- **Auto-expiry**: Donations with `expiry_time < NOW()` are set to status `expired` when listing (donor/receiver/tasks).
- **Status flow**: Posted → Accepted → Picked → Delivered (or Cancelled/Expired).
- **Notifications**: Donor gets instant notifications when accepted, picked, delivered (via Socket.io + DB).

**Backend**: `donationController.js` (create, update status, markExpiredDonations), notifications on each transition.  
**Frontend**: Post Food page (Leaflet maps, AI analyze), Active Donations, status tracking.

---

## 3. Food Browsing & Acceptance (Receiver)

- **Browse**: `GET /api/donations/available` with filters: food_type, location, expiry (imminent), quantity_min, **lat, lng, radius_km**.
- **Distance**: If receiver sends lat/lng (e.g. “Use my location”), results include `distance_km` and are sorted by distance.
- **Accept/Reject**: Accept donation → backend sets receiver_id and **auto-assigns** one available volunteer.

**Backend**: `getAvailableDonations` (filters + distance sort), `acceptDonation` (volunteer assignment).  
**Frontend**: Available Food page with filters, “Use my location”, distance shown on cards.

---

## 4. Volunteer Pickup & Delivery

- **Tasks**: `GET /api/donations/tasks`; optional **lat, lng** for distance-sorted list.
- **Accept**: Volunteer accepts task → `volunteer_id` set; donor/receiver/volunteer notified.
- **Progress**: Volunteer updates status to **Picked** then **Delivered**; on Delivered, 10 reward points added.
- **Rewards**: `GET /api/donations/rewards` (points, completedTasks); **leaderboard** from `GET /api/donations/leaderboard`.

**Backend**: `getAvailableTasks` (with distance), `acceptTask`, `updateDonationStatus`, rewards insert, leaderboard query.  
**Frontend**: Available Tasks (“Use my location”), Accept, Active Task (Picked/Delivered), Rewards + real leaderboard.

---

## 5. Real-time Notifications

- **Socket.io**: Backend attaches Socket.io to HTTP server; clients connect with `userId` in auth/query.
- **Events**: On every `createNotification(userId, message)` the server emits `notification` to room `user-{userId}`.
- **Frontend**: `SocketContext` connects with user id; components can listen to `lastNotification` or refetch notifications.

**Backend**: `Index.js` (Server + io), `utils/socket.js` (emitToUser), `notificationController.js` (emit on create).  
**Frontend**: `SocketProvider` in App, `useSocket()`.

---

## 6. Admin Panel & Dashboard

- **Users**: List by role, update name/phone/role, block/unblock (is_active), delete.
- **NGO approval**: NGO Approval page; approve sets `is_verified` and `is_active` so NGO can log in.
- **Donations**: Monitor all donations (existing donations list).
- **Stats**: Total/posted/delivered/expired donations, total/active volunteers, donors, receivers.
- **Leaderboard**: `GET /api/admin/leaderboard` (volunteers by points).

**Backend**: `adminController.js`, `adminRoutes.js`.  
**Frontend**: Admin dashboard, User Management, NGO Approvals, Donation Monitor, Reports, Complaints.

---

## 7. AI Food Quality (Gemini)

- **Endpoint**: `POST /api/ai/analyze-food` (multipart image); uses **Google Gemini** (env: `GEMINI_API_KEY`, `GEMINI_MODEL`).
- **Response**: qualityScore (Good/Edible/Unsafe), freshnessLevel, spoilageIndicators, packagingSafety, safeToDonate, recommendedExpiryHours, categorySuggestion, briefReason.
- **Donor flow**: On Post Food, upload image → “Analyze with AI (Gemini)” → show report; optional prefilled expiry/category.

**Backend**: `aiController.js`, `aiRoutes.js`, multer for image.  
**Frontend**: `donorService.analyzeFoodImage`, PostFood page AI section.

---

## 8. Smart Location & Distance

- **Maps**: Leaflet on Post Food (pickup + delivery pins); address + “My location”; reverse geocode (Nominatim).
- **Storage**: Pickup/delivery stored as text; optional “(lat, lng)” in string for distance.
- **Distance**: Haversine in backend for available donations and volunteer tasks when lat/lng provided; sort by distance; show km on cards.
- **ETA**: Distance-based; no external routing API (estimated time can be derived from distance if needed).

**Backend**: `parseCoordsFromLocation`, `haversineKm` in donationController; query params lat, lng, radius_km.  
**Frontend**: `LocationPicker.jsx`, receiver/volunteer “Use my location” and distance display.

---

## 9. Complaint Management

- **Submit**: `POST /api/complaints` (subject, description, optional donation_id).
- **Admin**: `GET /api/complaints/admin`, `PUT /api/complaints/:id/resolve`; notify complainant on resolve.

**Backend**: `complaintRoutes.js`, `complaintController.js`.  
**Frontend**: ComplaintDialog, Admin Complaints page (list + resolve).

---

## 10. Reports & Analytics

- **Reports**: `GET /api/admin/reports?from=&to=` (monthly aggregates: total_donations, delivered_count, cancelled_count, expired_count).
- **Export**: `GET /api/admin/reports/export` returns **Excel** (.xlsx) of all donations (ID, food_type, quantity, expiry, pickup_location, status, donor, receiver, created_at).
- **Dashboard**: Stats include total/posted/delivered/expired donations, users, volunteers, donors, receivers.

**Backend**: `getMonthlyReport` (date range), `exportReportsExcel` (exceljs), `getDashboardStats`.  
**Frontend**: Reports page with From/To date and “Export Excel” button.

---

## Environment

- **Backend** `.env`: `PORT`, `JWT_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL` (e.g. `gemini-1.5-flash`), `DB_*`.
- **DB**: Add `delivery_location` and `expired` status if not present:
  - `ALTER TABLE donations ADD COLUMN delivery_location TEXT NULL;`
  - `ALTER TABLE donations MODIFY COLUMN status ENUM(..., 'expired') DEFAULT 'posted';`

---

## Run

- **Backend**: `cd Backend && npm install && npm start` (port 8800).
- **Frontend**: `cd Frontend && npm install && npm run dev`.
- **Socket**: Connect to `http://localhost:8800` with `userId` in auth for real-time notifications.
