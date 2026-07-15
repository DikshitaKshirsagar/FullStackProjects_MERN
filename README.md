## ⚙️ Installation & Setup Guide

### 📌 Prerequisites

- Node.js (v18 or later)
- npm
- MongoDB (Local) or MongoDB Atlas
- Git

---

## 📥 Clone the Repository

```bash
git clone https://github.com/YOUR_GITHUB_USERNAME/FullStackProjects_MERN.git

cd FullStackProjects_MERN/ContactManagement
```

> Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username.

---

## 🔧 Backend Setup

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create a .env file and add:

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000

# Start the backend server
npm run server
```

The backend will run at:

```
http://localhost:5000
```

---

## 💻 Frontend Setup

Open a **new terminal** and run:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Start the React application
npm run dev
```

The frontend will run at:

```
http://localhost:5173
```