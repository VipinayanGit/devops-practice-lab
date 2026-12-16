# DevOps Practice Lab

A full-stack, lightweight web application designed specifically for hands-on DevOps practice, including containerization with **Docker**, orchestration with **Kubernetes**, infrastructure as code (IaC) with **Terraform**, cloud hosting on **AWS**, and continuous integration and deployment with **CI/CD** pipelines.

---

## 🚀 Features

- **Task Management (Full CRUD):**
  - Create new tasks with title and optional description.
  - View all tasks dynamically fetched from the SQLite database.
  - Mark tasks complete or pending with a single click.
  - Delete tasks with confirmation.
- **Real-Time Statistics Dashboard:**
  - Dynamic cards showing Total, Pending, and Completed tasks.
- **Application & API Health Check:**
  - Continuous status polling (`/api/health`) displaying API connectivity and SQLite database health.
  - Glowing status indicator on sidebar.
- **Clean Developer UI:**
  - Modern, responsive dark-mode dashboard built with pure CSS and Vanilla JavaScript (zero UI frameworks).
- **Decoupled Architecture:**
  - Standalone REST API backend (Python Flask) and static frontend (HTML/CSS/JS).

---

## 📁 Project Structure

```text
devops-practice-lab/
├── frontend/
│   ├── index.html       # Dashboard layout, sidebar & task management interface
│   ├── style.css        # Responsive dark-theme styling and micro-animations
│   └── script.js        # API interaction, CRUD handlers, and state management
├── backend/
│   ├── app.py           # Flask REST API endpoints and health checks
│   ├── database.py      # SQLite connection manager and table initializer
│   └── requirements.txt # Python dependencies (Flask, Flask-Cors)
└── README.md            # Documentation and instructions
```

---

## 🛠️ Technology Stack

- **Frontend:** HTML5, CSS3 (Modern Flexbox/Grid, Dark Theme), Vanilla JavaScript (ES6+ Fetch API)
- **Backend:** Python 3 (Flask RESTful API, Flask-CORS)
- **Database:** SQLite3 (Serverless file-based relational database)

---

## ⚙️ Local Installation & Execution

### Prerequisites
- Python 3.8+ installed on your system.
- Modern web browser (Chrome, Edge, Firefox, Safari).

---

### Step 1: Set Up & Start the Backend

1. Open your terminal and navigate to the `backend` folder:
   ```bash
   cd devops-practice-lab/backend
   ```

2. (Optional but recommended) Create and activate a virtual environment:
   - **On Windows (PowerShell):**
     ```powershell
     python -m venv venv
     .\venv\Scripts\Activate.ps1
     ```
   - **On Linux / macOS:**
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install required Python packages:
   ```bash
   pip install -r requirements.txt
   ```

4. Start the Flask application:
   ```bash
   python app.py
   ```
   *The backend will initialize the SQLite database (`devops_lab.db`) automatically and start listening at `http://localhost:5000`.*

---

### Step 2: Run the Frontend

Since the frontend is built with standard HTML, CSS, and Vanilla JavaScript, you can run it in multiple ways:

#### Option A: Direct Open in Browser
Double-click `devops-practice-lab/frontend/index.html` or open it directly in your browser.

#### Option B: Lightweight Local HTTP Server (Recommended)
Open a new terminal window in the `frontend` folder:
```bash
cd devops-practice-lab/frontend
python -m http.server 3000
```
Then visit `http://localhost:3000` in your web browser.

---

## 🔌 API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health-check endpoint verifying API & SQLite connectivity |
| `GET` | `/api/stats` | Retrieves task statistics (total, completed, pending) |
| `GET` | `/api/tasks` | Fetches all tasks in descending order |
| `POST` | `/api/tasks` | Creates a new task (`{ "title": "...", "description": "..." }`) |
| `PATCH`| `/api/tasks/<id>/complete` | Toggles completion status of a task |
| `DELETE`| `/api/tasks/<id>` | Deletes a task by ID |

---

## 🎯 Next Steps for DevOps Labs

This application is ready to serve as your testing sandbox for:
1. **Docker:** Writing Dockerfiles for the Flask backend and Nginx-served frontend.
2. **Kubernetes:** Deploying frontend and backend Pods, Services, and Ingress with ConfigMaps.
3. **CI/CD:** Creating GitHub Actions or GitLab CI pipelines for automated linting and testing.
4. **AWS / Terraform:** Provisioning cloud compute (EC2, ECS, or EKS) and deploying using IaC.

