# Service Connect Gig-Marketplace Run Guide

This guide describes how to run and test all components of the HomeServ application locally.

---

## 🏗 Prerequisites

- **Node.js** (v18 or higher recommended)
- **NPM** (installed with Node)
- **Expo Go** app installed on your physical iOS or Android device (for testing mobile apps)

---

## 1. Backend API Server

The backend is built with Express, TypeScript, and Prisma ORM.

### Setup & Run
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify your database connection string in [.env](file:///d:/projects/saas-product/saas-product/backend/.env):
   ```env
   DATABASE_URL="postgresql://<user>:<password>@<host>:5432/<database>"
   ```
   > ⚠️ Get the actual connection string from your Supabase project settings.
4. Generate the Prisma client & seed the database (resets and populates dummy data):
   ```bash
   npm run prisma:generate
   HL=true npm run db:seed
   ```
5. Start the development server (runs on port `5000`):
   ```bash
   npm run dev
   ```

- **Health Check Endpoint**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 2. Admin Dashboard (Web)

The operations admin panel is built with React, Vite, and Tailwind CSS.

### Setup & Run
1. Open a new terminal and navigate to the admin-web directory:
   ```bash
   cd admin-web
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify the API endpoint configuration in [.env](file:///d:/projects/saas-product/saas-product/admin-web/.env):
   ```env
   VITE_API_BASE_URL="http://localhost:5000/api"
   ```
4. Start the development server (runs on port `5173`):
   ```bash
   npm run dev
   ```
5. Open [http://localhost:5173/login](http://localhost:5173/login) in your browser.
   - **Credentials**: `admin@homeserv.com` / `admin123`

---

## 3. Mobile Apps (Customer & Worker Apps)

Both apps are built with React Native and managed by Expo.

### ⚠️ Critical Connection Configuration
To test the mobile apps on a physical device (via Expo Go) or emulator, they must connect to the backend server. 
Ensure the `BASE_URL` in the API service files matches your host machine's local network IP address (e.g. `192.168.1.100`):
*   **Customer App API Config**: [customer-app/src/services/api.js](file:///d:/projects/saas-product/saas-product/customer-app/src/services/api.js#L4)
*   **Worker App API Config**: [worker-app/src/services/api.js](file:///d:/projects/saas-product/saas-product/worker-app/src/services/api.js#L4)

---

### A. Customer App
1. Open a new terminal and navigate to the customer-app directory:
   ```bash
   cd customer-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo developer server on a custom port (e.g., `8091` to avoid conflicts):
   ```bash
   npx expo start --port 8091
   ```
4. **To Run**:
   - Scan the QR code with your phone camera (iOS) or the Expo Go app (Android).
   - Alternatively, press `a` to run on an Android emulator or `i` to run on an iOS simulator.

---

### B. Worker App
1. Open a new terminal and navigate to the worker-app directory:
   ```bash
   cd worker-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Expo developer server on a custom port (e.g., `8092` to avoid conflicts):
   ```bash
   npx expo start --port 8092
   ```
4. **To Run**:
   - Scan the QR code with your phone camera (iOS) or the Expo Go app (Android).
   - Alternatively, press `a` to run on an Android emulator or `i` to run on an iOS simulator.

---

## 💡 Testing OTP Authentication Bypass
Both apps use passwordless phone authentication.
1. Enter any 10-digit phone number.
2. When prompted on the OTP screen, enter **any 6-digit code** (e.g., `111111` or `123456`).
3. Press **Verify & Continue** to log in or register.
