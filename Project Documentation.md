# Project Documentation

## QR Event Ticketing Platform

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Who This Is For](#2-who-this-is-for)
3. [Core Features and Functionality](#3-core-features-and-functionality)
4. [System Architecture](#4-system-architecture)
5. [User Roles](#5-user-roles)
6. [How the Project Works — End-to-End Flow](#6-how-the-project-works--end-to-end-flow)
   - [6.1 Registration Flow](#61-registration-flow)
   - [6.2 QR Ticket Generation](#62-qr-ticket-generation)
   - [6.3 Event Entry and QR Scanning](#63-event-entry-and-qr-scanning)
   - [6.4 Offline Scanning and Sync](#64-offline-scanning-and-sync)
7. [Authentication and Security](#7-authentication-and-security)
8. [Database Design](#8-database-design)
9. [API Structure](#9-api-structure)
10. [Admin Panel](#10-admin-panel)
11. [Super Admin Panel](#11-super-admin-panel)
12. [Frontend Pages and UI](#12-frontend-pages-and-ui)

---

## 1. Project Overview

The **QR Event Ticketing Platform** is a full-stack web application that handles the complete lifecycle of event management — from event creation and user registration, to online payment, QR ticket generation, and physical entry scanning at the gate.

It is designed to replace manual, paper-based ticketing systems and fragmented spreadsheet tracking. Everything is managed in one place: the organizer creates events, users register and pay online, receive a QR code ticket via email, and show up at the venue where an admin scans their QR code to grant entry.

The system supports **multiple events running simultaneously**, each with their own set of admins and attendees. A single Super Admin has oversight of the entire platform.

---

## 2. Who This Is For

| Audience | How They Use It |
| -------- | --------------- |
| **Event organizers** | Use the Super Admin panel to create events and assign admin staff |
| **Event staff / gate managers** | Use the Admin panel to scan QR codes and manage attendees |
| **Attendees** | Register for events, pay online, receive tickets, and check in at the gate |

---

## 3. Core Features and Functionality

### For Attendees

- Browse available events on the homepage
- Register with name, email, phone, date of birth, and password
- Pay the event ticket fee securely via **Razorpay** (online payment gateway)
- Receive a unique QR code ticket by **email** upon payment confirmation
- Access a personal **dashboard** to view and download their QR tickets
- See their entry history (whether they have checked in or not)

### For Admins

- Log in securely with email and a **One-Time Password (OTP)** sent to their email (2-factor authentication)
- Access a real-time **dashboard** showing total registrations, check-ins, remaining entries, and recent activity
- Use the built-in **QR code scanner** (uses the device camera) to scan attendees at the gate
- Assign a **gate name** to the scanner device (e.g., "Gate A", "Gate B") so entry logs show where each person entered
- View and manage all registered users for their assigned event
- Reset a user's QR scan status if needed (e.g., if they were incorrectly scanned)
- View detailed **activity logs** of all admin actions

### For the Super Admin

- Create, update, and delete **events**
- Create and assign **admin accounts** to specific events
- View **cross-event analytics** — revenue, check-in rates, registrations across all events
- Manage all admins and their permissions
- Full read/write control over the entire platform

### Technical Highlights

- **Offline QR scanning**: The scanner works even without an internet connection. Scans are stored locally and synced to the database when connectivity is restored, with conflict resolution built in.
- **PWA (Progressive Web App)** support — the scanner page can be installed on a mobile device and used like a native app.
- **Dark/light mode** toggle across the entire application.
- **Sound and vibration feedback** on scan (success/error alerts).

---

## 4. System Architecture

The project follows a **monorepo full-stack architecture** using **Next.js App Router**, where both the frontend (React pages) and backend (API routes) live in the same codebase.

```
┌─────────────────────────────────────────────────┐
│                     Browser                      │
│  React Pages (Next.js App Router)                │
│  ┌──────────┐ ┌──────────┐ ┌─────────────────┐  │
│  │  User UI  │ │ Admin UI │ │ Super Admin UI  │  │
│  └──────────┘ └──────────┘ └─────────────────┘  │
└────────────────────┬────────────────────────────┘
                     │ HTTP Requests
                     ▼
┌─────────────────────────────────────────────────┐
│          Next.js API Routes (Backend)            │
│  /api/auth/*   /api/events/*   /api/scanner/*   │
│  /api/admin/*  /api/superadmin/*  /api/tickets/ │
└────────────────────┬────────────────────────────┘
                     │ Mongoose ODM
                     ▼
┌─────────────────────────────────────────────────┐
│              MongoDB Database                    │
│  users │ admins │ events │ tickets │ entries     │
│  otps  │ activitylogs │ superadmins │ registrations │
└─────────────────────────────────────────────────┘
```

**Middleware** ([middleware.ts](file:///c:/Users/akshay/Documents/Projects/qr/middleware.ts)) runs on every request and enforces route-level access control — redirecting unauthenticated users to the correct login page, and redirecting already-authenticated users away from login pages.

---

## 5. User Roles

The platform has three distinct roles, each with a separate login portal and scoped permissions:

| Role | Login URL | Capabilities |
| ---- | --------- | ------------ |
| **User** | `/login` | Register, pay, view own tickets, check entry history |
| **Admin** | `/admin` | Scan QR codes, view & manage attendees for assigned event |
| **Super Admin** | `/super-admin` | Full platform control — events, admins, analytics |

Each role is encoded inside a **JWT token** stored as an HTTP-only cookie. The middleware reads the role from the token to route users correctly.

---

## 6. How the Project Works — End-to-End Flow

### 6.1 Registration Flow

1. The attendee visits the homepage (`/`) and sees available events.
2. They click **Register** on an event, which navigates to `/register?eventId=<id>`.
3. They fill out a registration form: name, email, phone, date of birth, and a chosen password.
4. The system creates a Razorpay payment order via `/api/payment/create-order`.
5. The Razorpay payment popup opens in the browser. The user completes the payment (credit/debit/UPI/etc.).
6. The payment is verified server-side via `/api/payment/verify` using Razorpay's signature verification.
7. Upon successful payment, a **unique QR ID** and **QR code image** (as a base64 data URL) are generated for the user.
8. The user account and ticket are saved to the database, and a confirmation email with the QR ticket is sent.
9. The user is redirected to `/registration-success`.

### 6.2 QR Ticket Generation

- Each ticket contains a unique **QR ID** — a cryptographically random hex string generated using Node's `crypto.randomBytes()`.
- The QR code encodes this ID using the `qrcode` library, producing a PNG image embedded as a data URL.
- The QR image is emailed to the user and also stored in the database.
- Users can also view and download their QR tickets from their dashboard (`/dashboard`).

### 6.3 Event Entry and QR Scanning

1. An admin logs into `/admin` with their email and OTP (sent to their email).
2. They navigate to the **Scanner** page (`/admin/scanner`).
3. They select their gate name (e.g., "Gate A") before starting.
4. The browser accesses the device camera via the `html5-qrcode` library.
5. When a QR code is pointed at the camera, the scanner decodes it and sends the QR ID to `/api/scanner/scan`.
6. The backend performs three checks:
   - Is the QR ID valid and does it belong to a registered user?
   - Has this QR code already been scanned (already used)?
   - Is the current time within the event's allowed entry window?
7. If all checks pass → the ticket is marked as **used**, an entry record is saved, and the scanner shows a **green success screen** with sound + vibration.
8. If any check fails → the scanner shows a **red denial screen** with an error sound.

### 6.4 Offline Scanning and Sync

The scanner is designed to handle poor or no internet connectivity at event venues.

1. If the browser detects that the network is offline, the scanner switches to **offline mode**.
2. Scans are stored in the browser's **localStorage** with the QR ID, timestamp, and gate name.
3. When the network is restored, the system automatically (or manually via a button) sends the stored scans to `/api/scanner/sync`.
4. The sync endpoint processes each offline scan in order, marking tickets used and writing entry records.
5. **Conflict resolution**: if a QR code was scanned offline and someone tries to scan it again online, the system detects the duplicate and rejects the second scan.

---

## 7. Authentication and Security

### How Authentication Works

- After logging in, the backend signs a **JWT token** containing the user's ID, email, and role.
- The token is set as an **HTTP-only, Secure cookie** so JavaScript cannot access it.
- Every protected API route calls `getUserFromRequest()` from [lib/middleware.ts](file:///c:/Users/akshay/Documents/Projects/qr/lib/middleware.ts), which reads the cookie, verifies the JWT signature, and returns the decoded payload.
- The **Next.js Middleware** (Edge runtime) validates the token on every page request to protect frontend routes.

### Admin Two-Factor Authentication (OTP)

- Admins do not enter a password directly. Instead, entering their email triggers an OTP email.
- A one-time 6-digit code is generated, hashed, and stored in the `otps` collection with an expiry time.
- The admin enters the OTP, which is verified server-side, and only then is the JWT session created.

### Token Expiry

- All JWT tokens expire in **7 days**.
- The middleware performs a basic expiry check on the client side before allowing redirect decisions.
- All API routes perform a full server-side token verification.

---

## 8. Database Design

The application uses **MongoDB** with **Mongoose** as the ODM (Object-Document Mapper). Below is a description of each collection:

| Collection | Model File | Purpose |
| ---------- | ---------- | ------- |
| `users` | [User.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/User.ts) | Attendee accounts. Linked to a specific event. |
| `admins` | [Admin.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/Admin.ts) | Admin accounts. Each admin is assigned to one or more events. |
| `superadmins` | [SuperAdmin.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/SuperAdmin.ts) | The platform owner/operator account. |
| `events` | [Event.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/Event.ts) | Event details: name, date, venue, pricing, entry time window. |
| `tickets` | [Ticket.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/Ticket.ts) | QR tickets. Holds the QR ID, payment info, and scan status (`unused` / `used`). |
| `entries` | [Entry.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/Entry.ts) | A log record created every time a QR code is successfully scanned. Includes gate name and timestamp. |
| `activitylogs` | [ActivityLog.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/ActivityLog.ts) | Tracks all significant admin actions (logins, scans, user management). |
| `otps` | [OTP.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/OTP.ts) | Temporary OTPs for admin 2FA. Uses MongoDB TTL index to auto-expire. |
| `registrations` | [Registration.ts](file:///c:/Users/akshay/Documents/Projects/qr/models/Registration.ts) | Pre-payment registration records created when an order is initiated. |

**Key relationship:**

```
Event (1) ──── (many) User
User  (1) ──── (1)    Ticket
Ticket(1) ──── (many) Entry
Admin (many) ── (many) Event
```

---

## 9. API Structure

All backend logic lives inside the `app/api/` directory as Next.js Route Handlers. Each folder maps to a URL path.

### Authentication (`/api/auth/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/auth/register` | POST | Register a new user account |
| `/api/auth/login` | POST | Log in a user, returns JWT cookie |
| `/api/auth/admin/login` | POST | Trigger OTP email to admin |
| `/api/auth/admin/verify-otp` | POST | Verify OTP and create admin session |
| `/api/auth/superadmin/login` | POST | Super admin password login |
| `/api/auth/logout` | POST | Clear the auth cookie |
| `/api/auth/me` | GET | Return the currently authenticated user |

### Events (`/api/events/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/events` | GET | List all active events (public) |
| `/api/events` | POST | Create a new event (super admin only) |
| `/api/events/[id]` | GET | Get details of a specific event |
| `/api/events/[id]` | PUT | Update an event |
| `/api/events/[id]` | DELETE | Delete an event |

### Payments (`/api/payment/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/payment/create-order` | POST | Create a Razorpay order and return order ID |
| `/api/payment/verify` | POST | Verify payment signature, generate QR ticket |

### Scanner (`/api/scanner/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/scanner/scan` | POST | Process a live QR scan — validate and mark entry |
| `/api/scanner/sync` | POST | Sync a batch of offline-stored scans |

### Admin (`/api/admin/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/admin/dashboard` | GET | Aggregated dashboard stats for the admin's event |
| `/api/admin/users` | GET | List all registered users for the event |
| `/api/admin/users/[id]` | DELETE | Remove a user |
| `/api/admin/users/[id]/reset-qr` | POST | Reset a user's ticket scan status to unused |
| `/api/admin/registrations` | GET | List all registration records |
| `/api/admin/activity-logs` | GET | Retrieve admin activity log entries |
| `/api/admin/scan` | POST | Alternative scan endpoint |
| `/api/admin/bulk-scan` | POST | Process multiple scans in one request |

### Super Admin (`/api/superadmin/*`)

| Endpoint | Method | Description |
| -------- | ------ | ----------- |
| `/api/superadmin/admins` | GET, POST | List all admins / create a new admin |
| `/api/superadmin/admins/[id]` | PUT, DELETE | Update or remove an admin |
| `/api/superadmin/users` | GET | List all users across all events |
| `/api/superadmin/users/[id]` | GET, PUT, DELETE | Manage a specific user |
| `/api/superadmin/tickets` | GET | View all tickets across all events |
| `/api/superadmin/analytics` | GET | Cross-event analytics: revenue, check-in rates, registrations |

---

## 10. Admin Panel

The admin panel is available at `/admin`. Admins are created by the Super Admin and are each assigned to a specific event.

**Login Process:**
1. Admin enters their email address.
2. A 6-digit OTP is emailed to them.
3. They enter the OTP to complete login (no stored password needed).

**Admin Dashboard (`/admin/dashboard`):**
- Shows total registered users, total tickets issued, total check-ins, and remaining (not yet checked in).
- Lists recent entry activity with timestamps.
- Allows navigating to the user list or scanner.

**QR Scanner (`/admin/scanner`):**
- Uses the device's camera to continuously read QR codes.
- The admin selects a gate name before scanning (for tracking which gate was used).
- Provides instant visual, audio, and haptic feedback for each scan.
- Supports offline scanning with a visible sync indicator.

**Registrations (`/admin/registrations`):**
- A paginated table of all registered attendees for the event.
- Shows name, email, payment status, QR status, and entry time.
- Admin can download the list, reset QR status for individual users, or delete entries.

---

## 11. Super Admin Panel

The Super Admin is the top-level administrator of the entire platform. There is typically only one Super Admin account, created during the initial system setup via `POST /api/init`.

**Login:** `/super-admin` — uses email and password (no OTP).

**Super Admin Dashboard (`/super-admin/dashboard`):**
- Lists all events and their stats side by side.
- Allows creating new events with full details (name, description, date, venue, ticket price, entry time window).
- Allows creating admin accounts and assigning them to events.
- Shows cross-event charts: total revenue, registration trends, check-in rates.
- Provides full user management across all events.

---

## 12. Frontend Pages and UI

The user interface is built with **React** and **Tailwind CSS**, using the **Next.js App Router** for page organization.

| Page | Path | Description |
| ---- | ---- | ----------- |
| **Home** | `/` | Event listings, hero section, speakers, schedule |
| **Register** | `/register` | Event registration form and Razorpay payment |
| **Login** | `/login` | User login |
| **Dashboard** | `/dashboard` | User's personal ticket view, QR code display, download |
| **Registration Success** | `/registration-success` | Confirmation page shown after successful payment |
| **Payment** | `/payment` | Handles Razorpay redirect and post-payment confirmation |
| **About** | `/about` | About the event / platform |
| **Speakers** | `/speakers` | Event speaker profiles |
| **Schedule** | `/schedule` | Event schedule / agenda |
| **Contact** | `/contact` | Contact form |
| **Admin Login** | `/admin` | Admin email + OTP login |
| **Admin Dashboard** | `/admin/dashboard` | Event stats and user management |
| **Admin Scanner** | `/admin/scanner` | Live camera QR scanner |
| **Admin Registrations** | `/admin/registrations` | Attendee list and management |
| **Admin Settings** | `/admin/settings` | Admin account settings |
| **Super Admin Login** | `/super-admin` | Super Admin login |
| **Super Admin Dashboard** | `/super-admin/dashboard` | Full platform control panel |

**Shared UI Components:**

- `ThemeProvider` / `ThemeToggle` — manages and switches between dark and light mode
- `QRScanner` — camera-based scanner with offline support and feedback
- `Toast` — pop-up notification system (success, error, info)
- `admin-layout` — shared sidebar and navigation for admin pages
- `dashboard-stats` — reusable stat card components
- A comprehensive set of Radix UI-based components (`components/ui/`) including buttons, dialogs, tables, dropdowns, and more

---

*Last updated: September 2026*
