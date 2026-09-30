# QR Event Ticketing Platform

A full-stack web application for managing event registrations, ticket generation, and QR-based entry management. Built with Next.js, MongoDB, and Razorpay.

---

## Table of Contents

- [About](#about)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Project](#running-the-project)
- [Default Credentials](#default-credentials)
- [Available Routes](#available-routes)
- [Scripts](#scripts)
- [Deployment](#deployment)
- [License](#license)

---

## About

This platform allows organizers to create events, accept registrations with online payment, generate QR code tickets, and scan them at entry gates — including offline support. It supports three roles: **Users**, **Admins**, and a **Super Admin**.

---

## Tech Stack

| Layer      | Technology                          |
| ---------- | ----------------------------------- |
| Frontend   | Next.js 14, React 18, TypeScript    |
| Styling    | Tailwind CSS, Framer Motion         |
| Backend    | Next.js API Routes (serverless)     |
| Database   | MongoDB (Mongoose ODM)              |
| Auth       | JWT (custom) + NextAuth.js          |
| Payments   | Razorpay                            |
| QR Codes   | `qrcode` (generation), `html5-qrcode` (scanning) |
| Email      | Nodemailer (SMTP)                   |
| Deployment | Vercel                              |

---

## Prerequisites

Make sure the following are installed on your machine:

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v11 or higher
- [MongoDB](https://www.mongodb.com/) (local instance or MongoDB Atlas)

---

## Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/akshaykumarsaw/qr-event-ticketing-platform.git
   cd qr-event-ticketing-platform
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   Copy the example environment file and fill in your values:

   ```bash
   cp .env.example .env.local
   ```

   See the [Environment Variables](#environment-variables) section below for details.

4. **Initialize the Super Admin**

   Once the server is running, call the init endpoint once:

   ```bash
   curl -X POST http://localhost:3000/api/init
   ```

---

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/qr_ticketing_system

# Authentication
JWT_SECRET=your_jwt_secret_key_here          # min 32 characters
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000

# Razorpay (get from https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Email — SMTP (e.g. Gmail with App Password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Super Admin defaults (optional — defaults shown)
SUPER_ADMIN_EMAIL=superadmin@gmail.com
SUPER_ADMIN_PASSWORD=superadmin123
```

> **Note:** Never commit `.env.local` to version control. It is already listed in `.gitignore`.

---

## Running the Project

**Development mode:**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Production build:**

```bash
npm run build
npm start
```

---

## Default Credentials

After running the init endpoint (`POST /api/init`), the following default Super Admin account is created:

| Field    | Value                  |
| -------- | ---------------------- |
| Email    | `superadmin@gmail.com` |
| Password | `superadmin123`        |

> ⚠️ **Change these credentials immediately after your first login.**

---

## Available Routes

| URL                        | Description                        |
| -------------------------- | ---------------------------------- |
| `/`                        | Home — event listings              |
| `/register`                | User registration & payment        |
| `/login`                   | User login                         |
| `/dashboard`               | User ticket dashboard              |
| `/admin`                   | Admin login (with OTP)             |
| `/admin/dashboard`         | Admin event dashboard              |
| `/admin/scanner`           | QR code scanner (camera-based)     |
| `/admin/registrations`     | View all registrations             |
| `/admin/settings`          | Admin settings                     |
| `/super-admin`             | Super Admin login                  |
| `/super-admin/dashboard`   | Super Admin control panel          |

---

## Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm start          # Start production server
npm run lint       # Run ESLint
npm run init-db    # Seed the database with a Super Admin
```

---

## Deployment

This project is configured for deployment on [Vercel](https://vercel.com).

1. Push your code to GitHub.
2. Import the repository on Vercel.
3. Add all environment variables from `.env.local` to your Vercel project settings.
4. Deploy.

A `vercel.json` configuration file is included in the repository.

---

## License

This project is licensed under the [MIT License](LICENSE).
