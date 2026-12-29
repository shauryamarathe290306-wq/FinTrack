# 💰 FinTrack – Personal Expense Tracker

**FinTrack** is a full-stack personal expense tracking application that helps users manage their finances, monitor income and expenses, set budgets, and understand their spending habits through interactive dashboards and analytics.

## 🌐 Live Demo

- **Frontend:** https://fintrack-six-wine.vercel.app
- **Backend API:** https://fintrack-backend-7vl1.onrender.com
- **API Documentation:** https://fintrack-backend-7vl1.onrender.com/docs

## ✨ Features

- **User Authentication:** Secure registration and login using JWT authentication.
- **Dashboard:** View financial summaries, including total balance, income, and expenses.
- **Transaction Management:** Add, view, edit, and delete income and expense transactions.
- **Budget Management:** Create and manage budgets to monitor spending.
- **Analytics:** Visualize financial activity through interactive charts.
- **Recurring Expenses:** Track recurring financial commitments.
- **CSV Export:** Export transaction data for external use.
- **Dark and Light Themes:** Switch between visually coordinated themes.
- **Responsive Design:** Access the application across desktop, tablet, and mobile devices.
- **User Data Isolation:** Each user can access only their own financial records.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS
- Chart.js
- React Router

### Backend
- Python
- FastAPI
- SQLAlchemy
- Pydantic
- Alembic
- JWT Authentication
- Argon2 Password Hashing

### Database
- PostgreSQL

### Deployment and Tools
- Vercel (Frontend)
- Render (Backend and PostgreSQL)
- Docker
- Git and GitHub
- VS Code

## 📁 Project Structure

```text
FinTrack/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── routes/
│   │   └── ...
│   │
│   ├── migrations/
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── package.json
│   └── vercel.json
│
├── alembic.ini
├── .dockerignore
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project locally:

- Python
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```powershell
git clone https://github.com/shauryamarathe290306-wq/FinTrack.git
```

Navigate into the project:

```powershell
cd FinTrack
```

### 2. Backend Setup

Navigate to the backend directory:

```powershell
cd backend
```

Create and activate a virtual environment:

```powershell
python -m venv .venv
```

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the backend dependencies:

```powershell
pip install -r requirements.txt
```

Configure your local environment variables and PostgreSQL database connection before starting the backend.

Run database migrations:

```powershell
alembic upgrade head
```

Start the FastAPI server:

```powershell
uvicorn app.main:app --reload
```

Backend will be available at:

http://127.0.0.1:8000

API documentation:

http://127.0.0.1:8000/docs

### 3. Frontend Setup

Open a second terminal and navigate to the frontend directory:

```powershell
cd frontend
```

Install dependencies:

```powershell
npm install
```

Create a `.env` file inside the frontend directory with:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```powershell
npm run dev
```

The frontend will be available at the local URL displayed in your terminal, usually:

http://localhost:5173

## 🔐 Environment Variables

Configure the following variables in your local environment or deployment platform:

| Variable | Description |
|---|---|
| DB_HOST | PostgreSQL server hostname |
| DB_PORT | PostgreSQL server port |
| DB_NAME | Database name |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| SECRET_KEY | Secret key for JWT authentication |
| ALGORITHM | JWT signing algorithm |
| ACCESS_TOKEN_EXPIRE_MINUTES | JWT token expiration |
| FRONTEND_URL | Frontend URL allowed by CORS |
| VITE_API_URL | Backend API URL used by frontend |

**Important:** Never commit `.env` files, database passwords, JWT secrets, or other sensitive credentials to GitHub.

## 🔑 Authentication

FinTrack uses JWT-based authentication.

- Users can register using their username, email, and password.
- Passwords are securely hashed before being stored.
- Users authenticate through the login endpoint.
- Protected API endpoints require a valid Bearer token.
- User-specific records are isolated using authenticated user information.

## 🔌 Main API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/users/me` | Get current user details |
| GET | `/transactions/` | Retrieve transactions |
| POST | `/transactions/` | Create a transaction |
| GET | `/health` | Check backend health |

Additional endpoints are available through the interactive Swagger documentation.

## 🚀 Deployment

FinTrack is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Render PostgreSQL
- **Containerization:** Docker

The frontend communicates with the deployed backend through the `VITE_API_URL` environment variable.

The backend uses environment variables for database configuration, authentication, and CORS settings.

## 🎨 Design

FinTrack uses a modern financial dashboard interface featuring:

- Purple primary accent and blue secondary accent.
- Dark navy backgrounds and coordinated light theme.
- Rounded cards and subtle gradients.
- Interactive financial charts.
- Responsive navigation and layouts.
- Smooth transitions and hover effects.

## 🔮 Future Improvements

- Advanced financial reports.
- More detailed spending insights.
- Additional budgeting tools.
- Further security and performance improvements.

## 👨‍💻 Author

**Shaurya Marathe**

GitHub: [shauryamarathe290306-wq](https://github.com/shauryamarathe290306-wq)

## 📄 License

This project was developed as part of a software development internship project.
