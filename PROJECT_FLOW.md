# Food Link – Project Flow (Simple)

This document explains how the **Food Link** app works from start to finish, in simple terms.

---

## What is Food Link?

Food Link connects **donors** (people with surplus food), **receivers** (e.g. NGOs who need food), and **volunteers** (people who pick up and deliver). An **admin** manages users and donations.

---

## 1. User registration and login

- **Donor, Receiver, Volunteer** sign up (name, email, password, phone, role).  
  - Donors are active immediately. Receivers and volunteers need **admin approval** before they can log in.
- **Admin** gets a **notification** when a new Donor, Receiver, or Volunteer registers.
- Everyone logs in with email + password and gets a **JWT token** used for all later requests.

---

## 2. Donor: post food

1. Donor logs in and goes to **Post Food**.
2. Fills: food type (Veg/Non-Veg/Both), quantity, expiry date/time, **pickup location** (map), optional **delivery location** and photo, notes.
3. Submits → donation is created with status **Posted**.
4. Donor can see it under **Active Donations** and gets **notifications** when someone accepts it, when a volunteer is ready to pick up, when it’s picked up, and when it’s delivered.

---

## 3. Receiver: find and accept food

1. Receiver logs in and goes to **Available Food**.
2. Can filter by food type, location, expiry (e.g. “expiring in 24h”), and **radius (km)**. Can use **“My location”** to get distance-based results.
3. Sorts by **Newest**, **Expiring soon**, or **Nearest**.
4. Clicks **Accept donation** on a listing → that donation is now **accepted** and linked to the receiver.  
   - **No volunteer is auto-assigned** at this step.
5. Receiver waits for admin to assign a volunteer (see below).

---

## 4. Admin: assign volunteer and monitor

1. Admin sees all donations in **Donation Monitoring** and can filter by status (e.g. Posted, Accepted, Delivered, Expired).
2. For a donation that is **Accepted** (receiver has already accepted), admin can **assign a volunteer** from a dropdown.  
   - Once assigned, admin cannot change the volunteer until the volunteer cancels.
3. Admin gets **notifications** when:
   - A volunteer **cancels pickup**,
   - A volunteer **accepts** (from pool or “Ready to Pickup”).

---

## 5. Volunteer: see tasks, confirm, pick up, deliver

1. **Available Tasks**  
   - Volunteer sees donations that are **posted** and either unassigned or **assigned to them**.  
   - Can use **“Use my location”** to see distance.  
   - If assigned by admin: clicks **Ready to Pickup** → donation status becomes **Accepted** and it moves to **Active Task**.  
   - If unassigned: can **Accept** from the pool (if that flow is used); once admin assigns them, they do **Ready to Pickup** as above.

2. **Active Task**  
   - Shows the one donation they’re currently handling (accepted/picked).  
   - Actions: **Picked up** (food collected) → status **Picked**; then **Delivered** (handed to receiver) → status **Delivered**.  
   - Volunteer can **Cancel Pickup** if they were assigned but can’t do it; admin is notified.

3. **Rewards**  
   - When status becomes **Delivered**, the volunteer gets **reward points** (e.g. 10 per delivery).  
   - They can see their points and a **leaderboard** (top volunteers).

---

## 6. End-to-end flow (one donation)

| Step | Who        | What happens |
|------|------------|----------------|
| 1    | Donor      | Posts food (pickup + optional delivery location). Status: **Posted**. |
| 2    | Receiver   | Browses Available Food, accepts one. Status: **Accepted**, receiver_id set. |
| 3    | Admin      | In Donation Monitoring, assigns a volunteer to that donation. |
| 4    | Volunteer  | Sees it in Available Tasks, clicks **Ready to Pickup**. It moves to Active Task. |
| 5    | Volunteer  | Clicks **Picked up** → status **Picked**. |
| 6    | Volunteer  | Clicks **Delivered** → status **Delivered**, reward points added. |
| 7    | Donor      | Gets notification that donation was delivered. |

Donations can also go to **Cancelled** (donor/volunteer cancels) or **Expired** (past expiry time).

---

## 7. Other features

- **Notifications**: Stored in DB and sent in real time via **Socket.io** (e.g. donor, receiver, volunteer, admin get updates).
- **Complaints**: Any user can submit a complaint (optional donation link). Admin sees and can resolve; complainant is notified.
- **Reports**: Admin can view reports by date range and **export donations to Excel**.
- **Location/distance**: Pickup/delivery stored as text (address + optional coordinates). When receiver/volunteer sends **lat/lng**, backend computes distance and can sort by nearest.

---

## Summary

- **Donor** posts surplus food.  
- **Receiver** accepts it (no volunteer yet).  
- **Admin** assigns a **volunteer**.  
- **Volunteer** confirms (Ready to Pickup), picks up, then marks delivered and earns points.  
- Everyone stays updated via **notifications**.
