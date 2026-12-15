# CourseKart — Full-Stack Online Course Marketplace

CourseKart is a two-part application with a **Django + Django REST Framework** backend (port `8000`) and a **React + Vite** frontend (port `3000`).

## How to Run in VS Code

Open **two terminals** in VS Code and leave both running.

### Terminal 1 — Backend (Port 8000)

**Windows:**
```bash
cd backend
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_courses --with-orders
python manage.py runserver 8000
```

**macOS / Linux:**
```bash
cd backend
python3 -m venv env
source env/bin/activate
pip3 install -r requirements.txt
python3 manage.py migrate
python3 manage.py seed_courses --with-orders
python3 manage.py runserver 8000
```

### Terminal 2 — Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```

Ensure `frontend/.env` exists with:
```env
VITE_API_BASE_URL=http://localhost:8000
```

## Demo Accounts
- **Priya** / `secret123` (`instructor`) — owns all 54 seeded courses (including Pro Bundle IDs `9, 11, 18, 20, 42, 50`), manages instructor orders, and views the dashboard.
- **Arjun** / `secret123` (`learner`) — browses Pro Bundles, manages cart seats, places orders, and views order history.
