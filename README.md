# AirBooking – Flight Booking System

A full-stack flight booking application built with **React, Django REST Framework, and PostgreSQL**. AirBooking allows users to register, search for flights, book seats, manage trips, and track flight status. Administrators can approve users, manage flights, and monitor bookings.

## Features

### User Features
- User registration and JWT-based authentication.
- Account approval workflow: newly registered users remain pending until approved by an administrator.
- Login using username or email.
- Search flights by departure airport, arrival airport, travel date, and seat availability.
- View flight details and availability.
- Book flights with passenger seat selection.
- Simulated payment and booking confirmation.
- View bookings in My Trips.
- Cancel eligible upcoming bookings.
- View booking and payment status.

### Administrator Features
- Admin authentication and protected admin routes.
- View pending user registrations.
- Approve or reject user accounts.
- Manage flights and update flight status.
- View and manage bookings.
- View booking statistics through the admin dashboard.

### Live Flight Status
- Integration with the AirLabs API for live flight information.
- Local database fallback when live information is unavailable.
- Flight status information is displayed through the live-status API.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| Backend | Python, Django |
| API | Django REST Framework |
| Authentication | JWT (SimpleJWT) |
| Database | PostgreSQL |
| Background Tasks | Celery |
| Message Broker | Redis |
| Live Flight Data | AirLabs API |

## Project Structure

```text
AirBooking/
│
├── backend/
│   ├── config/
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── celery.py
│   │   └── ...
│   │
│   ├── users/
│   ├── flights/
│   ├── bookings/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── docs/
│   ├── homepage.png
│   ├── register.png
│   ├── login.png
│   ├── flightsearch.png
│   ├── flightdetails.png
│   ├── completedbooking.png
│   ├── mytrip.png
│   ├── cancelbooking.png
│   ├── userapproval.png
│   ├── flightmanagement.png
│   ├── bookingmanagement.png
│   └── email_notification.png
│
├── .gitignore
└── README.md
```

## Prerequisites

Install the following before setting up the project:

- Python 3.11 or a compatible version.
- Node.js and npm.
- PostgreSQL.
- Redis (required for Celery background tasks).
- Git.

## Backend Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd AirBooking
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the actual GitHub repository URL.

### 2. Navigate to the backend

```bash
cd backend
```

### 3. Create and activate a virtual environment

Windows PowerShell:

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

### 4. Install Python dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure environment variables

Create a `.env` file inside the `backend` directory.

Configure the following variables:

```env
# Django
SECRET_KEY=your_django_secret_key
DEBUG=True

# PostgreSQL
DB_NAME=airbooking_db
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432

# AirLabs API (optional)
AIRLABS_API_KEY=your_airlabs_api_key

# Email (optional)
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

The following variables are required by the application:

- `SECRET_KEY`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`

`DB_HOST` defaults to `localhost`, `DB_PORT` defaults to `5432`, and `DEBUG` defaults to `False`.

The AirLabs API key is optional. Without it, the application can use its local database fallback for flight status information.

**Important:** Never commit your actual `.env` file, database passwords, Django secret key, or third-party API keys to GitHub.

### 6. Create the PostgreSQL database

Create a PostgreSQL database using your preferred PostgreSQL client.

Example:

```sql
CREATE DATABASE airbooking_db;
```

Make sure the database credentials in `.env` match your PostgreSQL configuration.

### 7. Apply migrations

```bash
python manage.py migrate
```

### 8. Create an administrator account

```bash
python manage.py createsuperuser
```

Follow the prompts to create your administrator credentials.

### 9. Start the Django development server

```bash
python manage.py runserver
```

Backend:

`http://127.0.0.1:8000/`

## Redis and Celery Setup

Redis is used as the message broker for Celery background tasks.

Start Redis using your local Redis installation or Docker.

Example using Docker:

```bash
docker run -d --name airbooking-redis -p 6379:6379 redis
```

If the Redis container already exists, start it instead:

```bash
docker start airbooking-redis
```

Open another terminal, navigate to the backend directory, activate the virtual environment, and run the Celery worker:

```powershell
cd backend
.\venv\Scripts\Activate.ps1
celery -A config worker --pool=solo -l info
```

The project uses Celery to process account activation email tasks after an administrator approves a user.

**Email configuration:** The development configuration uses Django's console email backend by default. Generated email content is printed in the Celery worker terminal. This demonstrates background task execution and email generation. Actual external email delivery requires SMTP configuration.

## Frontend Setup

Open a new terminal.

### 1. Navigate to the frontend

```bash
cd frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The Vite development server will display the local frontend URL, normally:

`http://localhost:5173/`

Keep the backend server running while using the frontend.

## API Documentation

Base URL:

`http://127.0.0.1:8000/api/`

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register/` | Register a new user |
| POST | `/auth/login/` | User login |
| POST | `/auth/token/refresh/` | Refresh JWT access token |
| GET | `/auth/me/` | Retrieve authenticated user details |

### User Approval APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/auth/admin/users/pending/` | List pending users |
| POST | `/auth/admin/users/{id}/approve/` | Approve or reject a user |
| GET | `/admin/users/pending/` | List pending users (admin route) |
| POST | `/admin/users/{id}/approve/` | Approve or reject a user (admin route) |

### Flight APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/flights/` | List flights |
| GET | `/flights/search/` | Search available flights |
| GET | `/flights/{id}/` | Retrieve flight details |
| GET | `/flights/live-status/` | Retrieve live flight information |

Flight search supports filters such as departure airport, arrival airport, travel date, and available seats.

Live-status requests accept a flight number query parameter.

Example:

```http
GET /api/flights/live-status/?flight_number=6E1323
```

### Booking APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/bookings/` | Create a booking |
| GET | `/bookings/` | Retrieve the authenticated user's bookings |
| GET | `/bookings/{id}/` | Retrieve booking details |
| POST | `/bookings/{id}/cancel/` | Cancel an eligible booking |

### Administrator APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/flights/` | List flights for administration |
| POST | `/admin/flights/create/` | Create a flight |
| PUT | `/admin/flights/{id}/` | Update flight details |
| PUT | `/admin/flights/{id}/status/` | Update flight status |
| GET | `/admin/bookings/` | Access booking administration |

Administrator endpoints require appropriate administrator permissions and JWT authentication.

### User Approval Workflow

1. A user registers through the registration API.
2. The account is assigned `PENDING` approval status.
3. The user cannot log in until approved.
4. An administrator views pending registrations.
5. The administrator approves or rejects the account.
6. When approved, an account activation email task is queued through Celery.

## Booking Workflow

1. The user logs in.
2. The user searches for available flights.
3. The user opens flight details.
4. The user selects the number of seats.
5. The booking is created after availability validation.
6. The application simulates payment and confirms the booking.
7. The user can view the booking in My Trips.
8. Eligible upcoming bookings can be cancelled, and the associated seats are restored.

**Payment note:** Payment is simulated for this project. No real payment gateway or financial transaction is involved.

## Running Tests

Navigate to the backend directory and activate the virtual environment.

Run the complete test suite:

```bash
python manage.py test
```

The backend test suite was successfully executed with **18 passing tests**.

Coverage includes:

- User registration and approval.
- Login restrictions for pending users.
- JWT authentication.
- Administrator approval permissions.
- Flight search and filters.
- Flight detail and live-status fallback.
- Booking creation and seat availability.
- Booking cancellation and seat restoration.
- Booking ownership and access restrictions.

## Additional Features and Improvements

The following features and implementation improvements extend the core booking workflow:

1. **Live flight status integration:** AirLabs API integration to retrieve live flight information.
2. **Database fallback:** Local flight information is returned when live flight data is unavailable.
3. **Seat availability protection:** Booking creation uses database transactions and row-level locking to help prevent overbooking.
4. **Booking cancellation:** Eligible bookings can be cancelled, with seats restored to the associated flight.
5. **Background email processing:** Celery handles account activation email tasks asynchronously.
6. **JWT authentication:** Access and refresh token handling for protected application routes.
7. **Automated backend tests:** Tests cover important authentication, flight, and booking workflows.
8. **Departure-time validation:** Departed flights are excluded from customer flight search and cannot be booked.

## Screenshots

### Homepage

![Homepage](docs/homepage.png)

### User Registration

![Registration](docs/register.png)

### Login

![Login](docs/login.png)

### Flight Search

![Flight Search](docs/flightsearch.png)

### Flight Details

![Flight Details](docs/flightdetails.png)

### Booking Confirmation

![Booking Confirmation](docs/completedbooking.png)

### My Trips

![My Trips](docs/mytrip.png)

### Booking Cancellation

![Booking Cancellation](docs/cancelbooking.png)

### User Approval

![User Approval](docs/userapproval.png)

### Flight Management

![Flight Management](docs/flightmanagement.png)

### Booking Management

![Booking Management](docs/bookingmanagement.png)

### Email Notification

![Email Notification](docs/email_notification.png)

## Demonstration Video

A working demonstration of the AirBooking application is available here:

[**Watch AirBooking Demo Video**](https://drive.google.com/file/d/19daclNO4-RzjD4-A7p_Fzgxs2PJJUpOM/view?usp=sharing)

The demonstration covers the main application workflows and administrator functionality.

## Administrator Account

Create an administrator account locally using:

```bash
python manage.py createsuperuser
```

Use the credentials created during setup to access administrator functionality.

Do not publish real passwords or API keys in this repository.

## Environment and Security Notes

- Keep `.env` files out of version control.
- Do not expose Django secret keys or third-party API keys.
- Use a production-grade email backend before deploying real email delivery.
- Set `DEBUG=False` and configure production security settings before deployment.
- Configure production database credentials and allowed hosts appropriately.

## Author

**Project:** AirBooking – Flight Booking System

**Purpose:** Full-stack development assignment for YuAI Soft Solutions Pvt. Ltd.
