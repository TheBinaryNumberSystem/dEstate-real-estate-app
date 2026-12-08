# dEstate — Real Estate Marketplace (MERN + Firebase)

A full-stack real estate listing and property discovery web application built with **React**, **Redux Toolkit**, **Tailwind CSS**, **Express**, **MongoDB**, and **Firebase Storage**. Users can browse rental and sale properties, run fuzzy and multi-filter live searches, register/log in with JWT HttpOnly cookie authentication, reset passwords via email OTP, manage their profile, and create, update, or delete property listings with up to 6 images.

---

## Features

- **Authentication & Security**
  - User registration, login, logout, and account deletion with `bcryptjs` password hashing and `JWT` stored in `HttpOnly` cookies.
  - Token invalidation on password changes (`passwordChangedAt`).
  - Email OTP password reset flow (`Send OTP` → `Verify OTP` → `Reset Password`) with rate-limiting cooldown and protected route guards.
- **Property Listings**
  - Create, view, update, and delete listings with up to 6 images stored in Firebase Cloud Storage.
  - Supports rent/sell types, bedrooms, bathrooms, furnishing status, property type, facing direction, size, floor number, agreement/notice/lock-in periods, common amenities, up to 5 salient features, and brokerage fee/discount calculations.
  - Owner-only edit/delete permissions and image cleanup from Firebase Storage.
- **Search & Discovery**
  - Home page showcasing recent rental and sale listings.
  - Global navbar fuzzy search powered by `Fuse.js` with pagination (`/global-search`).
  - Live sidebar filtering on `/search` (location, rent/buy, validated min–max price range slider, furnishing, BHK, bathrooms, floor, agreement/lock-in, property type, facing, amenities, and sorting).
- **Responsive & Consistent UI**
  - Responsive layout across mobile, tablet, and desktop viewports (including collapsible mobile search filters and vertical mobile `My Listings` with scroll-triggered batch loading).
  - Unified loading indicators across page loads, image loads, live filtering, and form/modal actions.

---

## Tech Stack

- **Frontend (`client/`)**: React 19, Vite 7, Tailwind CSS v4, Redux Toolkit, React Router v7, React Hook Form, Axios, Fuse.js, React Icons, Firebase Web SDK
- **Backend (`api/`)**: Node.js (ESM), Express 5, Mongoose 8 (MongoDB Atlas), JSON Web Token (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `dotenv`, `multer`, `nodemailer`, `firebase-admin`

---

## Project Structure

```text
destate2025/
├── api/
│   ├── config/
│   │   ├── firebase.js                     # Firebase Admin Storage initialization
│   │   └── firebase-service-account.json   # (Not committed) Firebase Admin key
│   ├── controllers/                        # Route handlers (user, otp, listing, upload)
│   ├── models/                             # Mongoose schemas (User, Listing, Otp)
│   ├── routes/                             # Express routers
│   ├── uploads/                            # Multer upload middleware
│   ├── utils/                              # JWT verification, upload & error helpers
│   ├── .env                                # (Not committed) Backend environment variables
│   ├── .env.example                        # Sample backend environment file
│   ├── index.js                            # Express app entry point (port 3000)
│   └── package.json
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/                     # Navbar, Footer, Layout, Loader, Cards, Modal, PriceSlider
│   │   ├── pages/                          # Home, Search, SearchPage, EachListing, Create/UpdateListing, Profile, Auth
│   │   ├── services/api.js                 # Axios instance (http://localhost:3000/api)
│   │   ├── slices/                         # Redux Toolkit slices (userSlice, listingsSlice)
│   │   └── store/store.js
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── package.json                            # Root convenience scripts
└── README.md
```

---

## Prerequisites

- **Node.js** (v18+ recommended; tested with v26.13.0) and **npm**
- **MongoDB Atlas** cluster (or MongoDB connection string)
- **Firebase Project** with Cloud Storage enabled + Firebase Admin SDK service account JSON
- **Gmail Account** with 2-Step Verification enabled and an **App Password** (for password-reset OTP emails)

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/TheBinaryNumberSystem/dEstate-real-estate-app.git
cd dEstate-real-estate-app
```

### 2. Install dependencies
Install dependencies for the root scripts, backend (`api/`), and frontend (`client/`):
```bash
npm install
npm install --prefix api
npm install --prefix client
```

### 3. Configure Environment Variables (`api/.env`)
Create `api/.env` by copying `api/.env.example`:
```bash
cp api/.env.example api/.env
```
Fill in your credentials in `api/.env`:
```env
MONGO="mongodb+srv://<username>:<password>@<cluster-host>/destate?retryWrites=true&w=majority"
JWT_SECRET="your-long-random-secret"
JWT_EXPIRES_IN=1h
NODE_ENV=development
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-16-char-gmail-app-password"
```
> You can generate a secure `JWT_SECRET` using:
> `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### 4. Configure Firebase
1. In the **Firebase Console** → **Project Settings** → **Service accounts**, generate a new private key JSON file.
2. Save it as:
   ```text
   api/config/firebase-service-account.json
   ```
3. If you use your own Firebase project, update `storageBucket` in `api/config/firebase.js` and the Firebase config in `client/src/firebase.js`.

---

## Running the Application

Open two terminals in the project root:

**Terminal 1 — Start the Backend API (`http://localhost:3000`):**
```bash
npm run dev
```
*(Or `npm start` to run with `node api/index.js` without `nodemon`.)*

**Terminal 2 — Start the Frontend Client (`http://localhost:5173`):**
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser.

### Other Useful Scripts
- Lint frontend: `npm run lint --prefix client`
- Build frontend for production: `npm run build --prefix client`

---

## API Overview

Base URL: `http://localhost:3000/api`

| Route Group | Endpoints | Description |
| :--- | :--- | :--- |
| `/api/user` | `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `PUT /update`, `DELETE /delete` | Account registration, auth, profile & avatar updates |
| `/api/otp` | `POST /send-otp`, `POST /verify-otp`, `POST /reset-password` | Email OTP verification and password reset |
| `/api/listing` | `POST /create-listing`, `GET /get-all-listings`, `GET /get-listing/:id`, `GET /get-my-listings`, `PATCH /update-listing/:id`, `PUT /delete-listing-images/:id`, `DELETE /delete-listing/:id`, `DELETE /delete-all-listings` | Property listing CRUD and image management |
| `/api/upload` | `POST /images` | Standalone listing image upload helper |
