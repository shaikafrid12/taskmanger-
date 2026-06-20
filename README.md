# TaskFlow — Premium MERN Task Workspace

A state-of-the-art, high-end, and visually stunning Task Management Web Application. Built on the **MERN** stack (MongoDB, Express, React, Node.js) with real-time state synchronization via **Socket.io** and styled using a premium custom glassmorphic Tailwind CSS theme.

---

## Key Features

- 🔒 **Secure Authorization**: JWT-based session protection, state persistence, pre-save `bcryptjs` password hashing, and login/register interfaces.
- ⚡ **Real-Time Synchronizations**: Active Socket.io updates dynamically synchronize task insertions, modifications, status checks, and deletions across all open browser sessions.
- 📊 **Beautiful Statistics Overview**: Visual progress widgets displaying Completion Rates across total, pending, in-progress, and completed states.
- 🎨 **Harmonious Visual Themes**: A custom dark-mode-first aesthetic including vibrant gradients, sleek inputs, glassmorphic layout overlays, hover micro-animations, and styled scrollbars.
- ⚙️ **Advanced Filtering**: Instantly search by title, sort by due date, filter by custom status, or select task priorities (Low, Medium, High).
- 📱 **Fully Responsive Layout**: Integrated dashboard wrapper collapsing into a fluid footer menu on mobile viewports.

---

## Project Structure

```text
task-manager/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Navbar, Sidebar, TaskCard, TaskModal, StatCard
│   │   ├── context/        # AuthContext, ThemeContext
│   │   ├── pages/          # Login, Register, Dashboard
│   │   ├── services/       # api.js (Axios/Fetch), socket.js
│   │   └── index.css       # Custom glassmorphic utilities and Tailwind styles
│   └── tailwind.config.js
│
└── server/                 # Express & Node Backend
    ├── config/             # Mongoose connection
    ├── controllers/        # Auth and Task controller handlers
    ├── middleware/         # JWT verification, global error formatting
    ├── models/             # User and Task mongoose schemas
    ├── routes/             # Express API routers
    └── server.js           # Server starter incorporating Socket.io triggers
```

---

## Installation & Setup

### Prerequisites
- Node.js (v16+)
- MongoDB (running locally or MongoDB Atlas connection string)

### 1. Backend Server Configuration

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install the server dependencies:
   ```bash
   npm install
   ```
3. Configure your environment variables. A `.env` file has been prepared with defaults:
   - `PORT=5000`
   - `MONGO_URI=mongodb://127.0.0.1:27017/taskmanager`
   - `JWT_SECRET=super_secret_jwt_key_task_manager_2026`
   - `NODE_ENV=development`
4. Start your development server:
   ```bash
   npm run dev
   ```
   The backend API will run on `http://localhost:5000` with active console logs indicating database connection status.

---

### 2. Frontend React Configuration

1. Open a separate terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install the client dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web interface at `http://localhost:5173`.

---

## Tech Stack Overview

- **Frontend**: React, React Router Dom v6, Tailwind CSS, Lucide React, Socket.io-Client, CSS custom properties.
- **Backend**: Express.js, Node.js, Mongoose, JSONWebToken, BcryptJS, Socket.io.
- **Database**: MongoDB.
