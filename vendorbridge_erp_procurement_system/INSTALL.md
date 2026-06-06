# Installation & Setup Guide: VendorBridge ERP

VendorBridge is a complete, dynamic Procurement & Vendor Management ERP built with **React**, **Vite**, **Tailwind CSS**, and **Supabase**. It is fully operational with a mock database fallback, meaning you can run it immediately and then hook up your real database when ready.

---

## Prerequisites
- **Node.js:** version 18.0.0 or higher is required.
- **npm:** usually bundled with Node.

---

## 1. Quick Local Execution

Run the following commands in your terminal:

```bash
# 1. Install project dependencies
npm install

# 2. Start the local development server
npm run dev
```

Once running, open the URL displayed in the terminal (typically `http://localhost:5173`) in your browser to access the system.

### Login Demo Credentials
To explore the system workflows under different roles, use the following login credentials:
- **Procurement Officer:** username `procurement` / password `password`
- **Manager / Approver:** username `manager` / password `password`
- **Supplier Partner:** username `vendor_acme` / password `password`
- **System Admin:** username `admin` / password `password`

---

## 2. Supabase Integration Setup

To connect a live Supabase database:

1. **Create a Supabase Project:**
   Log in to the [Supabase Console](https://supabase.com) and spin up a new project.

2. **Initialize Schema & Seed Data:**
   - In your Supabase project dashboard, navigate to the **SQL Editor**.
   - Open the file `supabase_schema.sql` located at the root of this project.
   - Copy its entire contents, paste them into the SQL Editor, and click **Run**.
   - This creates all required tables (profiles, vendors, rfqs, quotations, approvals, purchase orders, invoices, activity logs) and seeds the default roles and demo records.

3. **Connect the Application:**
   - Run the application (`npm run dev`) and log in.
   - In the sidebar footer menu on the left, click **DB Connection**.
   - In the modal dialog, enter your Supabase **Project URL** and **API Anon Key** (available under Project Settings > API).
   - Click **Connect DB**. The app will immediately link to your database and load data in real-time.

---

## 3. Production Deployment

To package the application for production hosting:

```bash
# Compile and build assets
npm run build
```

This compiles optimized assets into the `/dist` directory, ready to be deployed on static hosting providers like Netlify, Vercel, or AWS S3.
