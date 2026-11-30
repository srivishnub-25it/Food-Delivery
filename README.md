# DeliveryPro – Food Delivery Management Platform

**DeliveryPro** is a modern, responsive, SaaS-style Food Delivery Management Platform built using **HTML5, CSS3, Vanilla JavaScript (ES6+), Chart.js, Lucide Icons, and LocalStorage**. It connects **Customers, Restaurants, Delivery Partners, and Administrators** through a unified, interactive web interface.

> **Frontend Simulation Note:** This project runs 100% client-side with browser `LocalStorage` persistence. Authentication, live order tracking progression, route optimization, payment transactions, email alerts, and support chat are simulated in JavaScript for demonstration and portfolio evaluation.

---

## Features

- **Role-Based Authentication & Access (`login.html`, `register.html`):**
  - Supports **Admin**, **Restaurant Manager**, **Delivery Partner**, and **Customer** roles.
  - Form validation, password strength meter, show/hide password toggle, Remember Me, and one-click demo logins.
- **Analytics Dashboard:**
  - Live KPI cards (Total Orders, Total Revenue in ₹, Active Deliveries, Total Restaurants, Total Customers, Available Partners).
  - Interactive **Chart.js** charts (Daily Orders, Weekly Revenue Trend, Order Status Split).
  - Top-performing restaurants, recent orders table, delivery SLA metrics, and live activity feed.
- **Order Management:**
  - Full CRUD with modal forms, quick menu dish pills, search, status filter, date filter, multi-column sorting, inline status updates, and CSV export.
  - Automatically syncs linked payment transactions and delivery partner availability.
- **Restaurant Management:**
  - Card grid with cuisine/status filters, search, availability toggle, detailed menu view, and add/edit/delete operations.
- **Delivery Partner Management:**
  - Fleet roster, status updates (`Available`, `On Delivery`, `Offline`, `Break`), order assignment modal, and delivery history with automatic status updates.
- **Live Order Tracking (Simulated):**
  - Visual 5-stage progress timeline (`Order Placed` → `Restaurant Preparing` → `Food Ready` → `Out for Delivery` → `Delivered`) with manual advance and timer-based auto-simulation.
- **Route Optimization (Simulated):**
  - Interactive city coordinate grid comparing unoptimized routes vs. a JavaScript Nearest-Neighbor + 2-opt optimized sequence with distance & time savings.
- **Payment Management (Simulated):**
  - Search and filter transactions across UPI, Credit Card, Cash on Delivery, Net Banking, and Mobile Wallet; simulate successful/failed payments and refunds.
- **Customer Management & Reviews:**
  - Customer directory with computed total orders, total spending (₹), preferences, and order history.
  - Interactive star rating submission that dynamically recalculates restaurant and partner ratings.
- **Reports & Exports:**
  - Live reports using LocalStorage data with Chart.js visualizations, **CSV export**, **Print view**, and **PDF export** (via jsPDF).
- **SaaS Polish & Bonus Features:**
  - Dark / Light mode toggle, Global Search across all modules, Notification dropdown, Simulated Email Log, Live Chat Support widget, Toast notifications, Custom Confirmation dialogs, and Mobile-responsive drawer navigation.

---

## Technologies Used

- **HTML5** – Semantic markup and accessible structure
- **CSS3** – Custom properties, Flexbox/Grid, Dark Mode variables, print styles, and responsive breakpoints
- **Vanilla JavaScript (ES6+)** – Modular namespace architecture (`DP.*`) without frameworks
- **Chart.js** – Interactive analytics and report visualizations
- **Lucide Icons** – Clean, consistent vector iconography
- **jsPDF** – Client-side PDF report generation
- **LocalStorage** – Persistent state across browser refreshes

---

## Installation & Running Locally

1. Download or clone the `DeliveryPro` folder.
2. Open `login.html` (or `index.html`) directly in any modern browser, **or** serve locally for the best experience:
   ```bash
   # Using Python
   cd DeliveryPro
   python -m http.server 8080
   ```
   Then visit `http://localhost:8080/login.html`.

---

## Android Preview

Use **Download Android APK** on the deployed sign-in page to install DeliveryPro on Android 8.0 or later. The APK is built and signed during each Netlify deploy. It is for sideloading, not for distribution through Google Play. Android may ask you to allow installs from the browser you used to download it.

The app bundles the site for offline use. Its account and demo data stay on the device and do not sync with the web version. Use the web version for file exports. Each deploy signs the preview APK with a new key, so installing a newer preview requires uninstalling the previous one, which also removes its local data.

---

## Demo Login Credentials

You can use the **One-Click Demo Buttons** on `login.html` or enter these credentials manually:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@deliverypro.in` | `Admin@123` |
| **Restaurant Manager** | `manager@spicegarden.in` | `Manager@123` |
| **Delivery Partner** | `rahul@deliverypro.in` | `Partner@123` |
| **Customer** | `ananya@customer.in` | `Customer@123` |

---

## Project Structure

```text
DeliveryPro/
├── index.html
├── login.html
├── register.html
├── README.md
├── assets/
│   └── images/          # Custom SVG restaurant banners & partner avatars
├── css/
│   ├── style.css        # Design tokens, base UI & auth styles
│   ├── dashboard.css    # Shell, sidebar, topbar, tables, modals & widgets
│   └── responsive.css   # Tablet & mobile breakpoints
└── js/
    ├── utils.js         # Formatting, toasts, modals, theme, CSV export
    ├── data.js          # LocalStorage persistence & Indian sample dataset
    ├── auth.js          # Simulated auth, registration & role access control
    ├── app.js           # Router, global search, notifications, chat & settings
    ├── dashboard.js     # KPI metrics & Chart.js dashboard visualizations
    ├── orders.js        # Order CRUD, search, filters & partner sync
    ├── restaurants.js   # Restaurant directory, menus & availability
    ├── delivery.js      # Fleet management, order dispatch & history
    ├── tracking.js      # 5-stage live order tracking simulator
    ├── routes.js        # 2D coordinate route optimization demonstration
    ├── payments.js      # Simulated transactions & refund processor
    ├── customers.js     # Customer profiles, spending & order history
    ├── reviews.js       # Ratings & interactive review submission
    └── reports.js       # Analytics, CSV, Print & PDF reporting
```

---

## Screenshots

*(Add screenshots of the Login Page, Admin Dashboard, Orders Table, Live Tracking, and Route Optimization map here before publishing to GitHub.)*

---

## Future Enhancements

- REST / GraphQL backend with PostgreSQL or MongoDB for multi-user real-time sync.
- WebSockets / Server-Sent Events for live restaurant kitchen and rider telemetry.
- Real payment gateway integration (Razorpay / Stripe) via secure backend webhooks.
- Mapbox or Google Maps Directions API integration for turn-by-turn routing.
