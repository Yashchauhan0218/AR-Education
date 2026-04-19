# AR-Based Educational Content Viewer

## 🌟 Overview
The **AR-Based Educational Content Viewer** is a modern, full-stack web application designed to bring complex scientific and educational concepts to life using Augmented Reality (AR) and 3D visualization. 

By leveraging WebXR technologies, the application allows students to explore detailed 3D models (like biology, physics, and robotics) directly in their browser—without needing to download any dedicated applications.

---

## 🏗️ Technology Stack
This project follows a custom **MERN-inspired** architecture, opting for Vanilla JavaScript on the frontend to remain lightweight and beginner-friendly:

### Frontend (Client-side)
* **HTML5 & CSS3**: Structured with semantic HTML and styled with a custom "Glassmorphism" dark theme.
* **Vanilla JavaScript**: Handles UI state, DOM manipulation, and API communications without heavy frameworks like React.
* **`<model-viewer>`**: A Google-developed web component that handles the WebGL 3D rendering and seamlessly transitions to native AR modes (WebXR for Android, QuickLook for iOS).

### Backend (Server-side)
* **Node.js & Express.js**: Provides the RESTful API to serve data to the frontend.
* **MongoDB & Mongoose**: NoSQL database used to store User profiles and Course/Model data securely.
* **JSON Web Tokens (JWT)**: Handles secure, stateless user authentication.
* **Bcrypt.js**: Secures user passwords by hashing them in the database.

---

## 📂 Project Structure

```text
/AR-Edu-Viewer
│
├── /backend
│   ├── /config         # Database connection logic (db.js)
│   ├── /controllers    # Logic handlers for the routes
│   │   ├── authController.js   # Handles Login/Signup & JWT generation
│   │   └── courseController.js # Handles fetching & bookmarking courses
│   ├── /middleware     # Express middlewares (e.g., authMiddleware to protect routes)
│   ├── /models         # Mongoose Database Schemas (User, Course)
│   ├── /routes         # API endpoint definitions (/api/auth, /api/courses)
│   └── server.js       # Main backend entry point (runs on port 3000)
│
├── /frontend
│   ├── /css            # Stylesheets (styles.css)
│   ├── /js             # Frontend Logic
│   │   ├── api.js      # Global Fetch wrapper (attaches JWT token automatically)
│   │   ├── app.js      # Dashboard logic (fetching courses, searching, rendering)
│   │   ├── ar.js       # Handles the AR Modal and <model-viewer> injection
│   │   ├── auth.js     # Handles Login/Signup form submissions
│   │   └── landing.js  # Smooth scrolling and animations for the landing page
│   ├── index.html      # Demo Landing Page (No Auth required)
│   ├── login.html      # Authentication Page
│   └── dashboard.html  # Main Application interface (Auth required)
│
├── package.json        # Node.js dependencies and scripts
└── .env                # Secret environment variables (PORT, MONGO_URI, JWT_SECRET)
```

---

## ⚙️ How It Works (Data Flow)

### 1. Authentication Flow
When a user visits `login.html` and creates an account:
1. `auth.js` captures the email/password and calls the `/api/auth/register` API.
2. The request reaches `server.js` ➡️ `authRoutes.js` ➡️ `authController.js`.
3. The backend hashes the password using **Bcrypt**, saves the `User` document in **MongoDB**, and generates a **JWT token**.
4. The token is sent back to the frontend, where `auth.js` saves it in the browser's `localStorage` and redirects the user to the dashboard.

### 2. API Communication (`api.js`)
To securely communicate with the backend, `api.js` acts as an interceptor. Every time the frontend makes a request (like fetching courses), `api.js` grabs the JWT token from `localStorage` and attaches it to the `Authorization` header (`Bearer <token>`). If the token is invalid, the backend rejects the request via `authMiddleware.js`.

### 3. Loading the Dashboard (`app.js`)
When `dashboard.html` loads:
1. `app.js` first checks if the user has a token. If not, they are kicked back to `login.html`.
2. It makes a secure `GET` request to `/api/courses`.
3. The backend queries MongoDB for all available 3D courses and returns them.
4. `app.js` dynamically generates HTML cards for each course and injects them into the DOM.

### 4. Experiencing Augmented Reality (`ar.js`)
When a user clicks **"View in AR"** on a course:
1. `ar.js` triggers an overlay modal in the UI.
2. It dynamically injects the `<model-viewer>` HTML tag, passing the `modelUrl` (a `.glb` 3D file) of the selected course.
3. The component downloads the 3D model and renders it.
4. If a user is on a mobile device, tapping the AR button inside the viewer activates the phone's camera, projecting the 3D object into the real physical world.

### 5. Bookmarking System
Users can click the Bookmark icon on any course:
1. `app.js` sends a POST footprint to `/api/courses/:id/bookmark`.
2. The user's document in MongoDB is updated to include that Course ID.
3. The frontend updates the UI to highlight the bookmark and allows the user to filter courses by "My Bookmarks."

---

## 🚀 Running the Project Locally

1. Open a terminal in the project root directory.
2. Ensure you have your `.env` file configured in `/backend/.env`.
3. Run the development server (runs backend and serves the static frontend):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:3000` in your browser.
