# MediFlow – Clinic Management System

MediFlow is a full-stack Clinic Management System designed to simplify clinic operations, appointment scheduling, patient management, doctor workflows, and queue management.

The application provides separate dashboards and role-based access for Admins, Doctors, Receptionists, and Patients.

## Features

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Patient registration and login
- Protected API endpoints
- Secure password hashing
- Walk-in patient account activation

### 2. Patient Management
- Patient registration
- Patient profile management
- Personal medical history
- Appointment booking and cancellation
- Patient-specific medical record access

### 3. Doctor Management
- Doctor profile management
- Doctor availability management
- Appointment management
- Consultation completion
- Medical record creation
- Doctor-specific medical records

### 4. Receptionist Management
- Walk-in patient registration
- Existing patient account reuse
- Appointment booking
- Automatic queue token generation
- Queue status management
- Patient account activation link generation

### 5. Walk-in Patient Account Activation
- Secure one-time activation links
- Patient self-service password setup
- Password and confirmation validation
- Django password validation
- Invalid and previously used activation link protection
- Patient login after successful activation

### 6. Queue Management
- Automatic token generation
- Daily token numbering
- Waiting and In Progress status
- Emergency priority support
- Appointment and queue status synchronization

### 7. Medical Records
- Symptoms and diagnosis
- Doctor notes
- Prescription
- Treatment plan
- Follow-up date
- Patient medical history

### 8. Admin Dashboard
- Dashboard statistics
- Patient management
- Doctor management
- Appointment management

### 9. AI Integration
- Gemini AI-powered medical notes summarization
- AI-generated summaries for doctor review

### 10. Notifications
- Appointment booking notifications
- Walk-in booking notifications
- Queue status notifications
- Consultation completion notifications


## Application Screenshots

### Login Page
![MediFlow Login](docs/screenshots/login.png)

### Admin Dashboard
![Admin Dashboard](docs/screenshots/admin-dashboard.png)

### Doctor Dashboard
![Doctor Dashboard](docs/screenshots/doctor-dashboard.png)

### Receptionist Dashboard
![Receptionist Dashboard](docs/screenshots/receptionist-dashboard.png)

### Queue Management
![Queue Management](docs/screenshots/queue-management.png)

### Patient Dashboard
![Patient Dashboard](docs/screenshots/patient-dashboard.png)

## Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Python
- Django
- Django REST Framework
- Simple JWT

### Database
- MySQL

### AI
- Google Gemini API

### Tools
- Git
- GitHub
- Postman
- VS Code

## Project Structure

```text
MediFlow/
│
├── backend/
│   ├── accounts/
│   ├── appointments/
│   ├── patients/
│   ├── doctors/
│   ├── queue_management/
│   ├── medical_records/
│   ├── notifications/
│   ├── ai_assistant/
│   ├── analytics/
│   ├── config/
│   ├── requirements.txt
│   └── manage.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── services/
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## User Roles

| Role | Responsibilities |
|---|---|
| Admin | Manage doctors, patients and appointments |
| Doctor | Manage consultations and medical records |
| Receptionist | Register walk-in patients, book appointments and manage queues |
| Patient | Manage profile, book appointments and view medical history |

## Installation and Setup

### Prerequisites

- Python
- Node.js and npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Yogesh-io/MediFlow.git
cd MediFlow
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Backend Environment

Copy the example environment file:

```powershell
Copy-Item .env.example .env
```

Configure the environment variables in `backend/.env`:

```env
SECRET_KEY=your_django_secret_key
DEBUG=False

DB_NAME=mediflow_db
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_HOST=127.0.0.1
DB_PORT=3306

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model_name

FRONTEND_URL=http://localhost:5173
```

Create a MySQL database named `mediflow_db` and configure your database credentials.

### 4. Run Database Migrations

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000/

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```powershell
Copy-Item .env.example .env
```

Configure the API URL in `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Start the React development server:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173/

## Security

- JWT authentication
- Role-based API permissions
- Environment-based secret configuration
- Django password hashing
- Secure one-time account activation tokens
- Invalid and previously used activation link protection
- Password validation
- Protected API resources
- Patient-specific medical history access

Never commit `.env` files, database passwords, API keys, or Django secret keys.

## Future Enhancements

- Email-based activation links and notifications
- Online deployment
- Automated testing
- Enhanced analytics and reporting
- Improved frontend code splitting

## Disclaimer

MediFlow is a portfolio and demonstration project. It is not intended to replace a production-grade clinical information system without additional security, privacy, compliance, backup, and clinical validation.

## Author

**Yogesh Shete**

GitHub: https://github.com/Yogesh-io

Project Repository: https://github.com/Yogesh-io/MediFlow