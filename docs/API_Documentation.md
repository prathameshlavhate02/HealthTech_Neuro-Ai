# MediScan AI: REST API Documentation

Base URL: `http://localhost:5000/api`

---

## 1. Authentication System

### Register Patient
* **Endpoint**: `POST /auth/register`
* **Access**: Public
* **Payload**:
  ```json
  {
    "name": "Jane Doe",
    "email": "jane@example.com",
    "password": "password123",
    "age": 28,
    "gender": "Female",
    "phone": "555-0199"
  }
  ```
* **Response**: `201 Created` with JWT `token` and user profiles.

### Register Doctor
* **Endpoint**: `POST /auth/doctor/register`
* **Access**: Public
* **Payload**:
  ```json
  {
    "name": "Dr. Sarah Connor",
    "email": "sarah@mediscan.ai",
    "password": "password123",
    "specialization": "Pulmonologist",
    "experience": 12,
    "hospital": "Metro Clinic",
    "fees": 150,
    "phone": "555-0100"
  }
  ```

### Login User/Doctor
* **Endpoint**: `POST /auth/login`
* **Access**: Public
* **Payload**:
  ```json
  {
    "email": "jane@example.com",
    "password": "password123"
  }
  ```

### Get My Profile
* **Endpoint**: `GET /auth/me`
* **Access**: Private (Bearer Token)

---

## 2. AI Diagnostics Engine

### Analyze Symptoms
* **Endpoint**: `POST /symptom/check`
* **Access**: Private (Patient role)
* **Payload**:
  ```json
  {
    "symptoms": ["fever", "cough"],
    "body_part": "Chest",
    "age": 30,
    "gender": "Male",
    "duration": 3
  }
  ```
* **Response**: Returns possible conditions list, probability percentages, severity, and actions recommendations.

---

## 3. Consultations & Scheduling

### List Doctors
* **Endpoint**: `GET /doctors`
* **Query Parameters**: `specialization` (optional filter)
* **Access**: Private

### Book Consultation Slot
* **Endpoint**: `POST /appointments`
* **Access**: Private (Patient role)
* **Payload**:
  ```json
  {
    "doctorId": "doc1",
    "date": "2026-05-30",
    "slot": "Monday 9:00 AM - 1:00 PM",
    "type": "video",
    "notes": "Chest congestion"
  }
  ```

### Update Consultation Status
* **Endpoint**: `PUT /appointments/:id`
* **Access**: Private (Doctor role only)
* **Payload**:
  ```json
  {
    "status": "accepted" 
  }
  ```
  *(Options: `accepted`, `rejected`, `completed`)*

---

## 4. Patient Diagnostics & History

### List Reports Archive
* **Endpoint**: `GET /reports`
* **Access**: Private

### Fetch Patient Medical Chart
* **Endpoint**: `GET /reports/history/:patientId`
* **Access**: Private

### Update Patient Notes
* **Endpoint**: `PUT /reports/history/:patientId`
* **Access**: Private (Doctor role only)
* **Payload**:
  ```json
  {
    "notes": "Patient advised to complete COVID-19 isolation. Prescribed standard antihistamines."
  }
  ```

### Stream Medical Report PDF
* **Endpoint**: `GET /reports/:id/pdf`
* **Access**: Private
* **Response**: Binary PDF application attachment stream.
