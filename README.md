# 🏥 MediScan AI – AI-Powered Healthcare Assistant

MediScan AI is a full-stack, production-ready healthcare application featuring real-time AI-based symptom triaging, automated clinical reports compilations, and structured appointment booking scheduling.

---

## 🚀 Key Features

* 🔐 **Secure Session Auth**: JWT token authentication with role guards (Patient and Medical Doctor views).
* 🤖 **AI Symptom Analyzer**: Custom weighted rules engine mapping patient symptoms to condition probabilities and severities.
* 📅 **Consultation Booking**: Search doctor specialties, filter by ratings/fees, and request/manage appointment slots.
* 📊 **Interactive Diagnostics Dashboards**: Recharts timeline graphs displaying symptom trends, and clinics appointment bar charts.
* 📂 **Clinical History Editor**: Unified medical record history notes where doctors write advice and update logs.
* 📄 **Automated PDF Reports**: Click to download high-quality clinical reference summaries generated via `pdfkit`.
* 🔒 **Dual Database Architecture**: Auto-fallback to local JSON files mock database if MongoDB URI is omitted, providing a zero-config sandbox out-of-the-box.

---

## 🧱 Project Structure

* `frontend/`: React + Vite SPA, styled with glassmorphism and Tailwind CSS.
* `backend/`: Node + Express REST API server.
* `ai-model/`: Custom symptom mapping matrix and Python diagnostic algorithm.
* `docs/`: REST endpoints specs.
* `ppt/`: Pitch slides outline.

---

## ⚡ Quick Start (Local Run)

### 1. Requirements
Ensure you have the following installed:
* Node.js (v20+)
* Python (v3+)

### 2. Configure Environment Variables
Inside `backend/` directory, copy `.env.example` to `.env`:
```bash
cp backend/.env.example backend/.env
```
*(Leave `MONGODB_URI` empty to run in Zero-Config JSON Mock Database mode, or fill it with your MongoDB Atlas connection string).*

### 3. Install & Start Backend
Open a terminal in the root folder:
```powershell
cd backend
npm install
npm run dev
```
*(The backend will start on [http://localhost:5000](http://localhost:5000)).*

### 4. Install & Start Frontend
Open a separate terminal in the root folder:
```powershell
cd frontend
npm install
npm run dev
```
*(Open your browser at [http://localhost:5173](http://localhost:5173)).*

---

## 🐳 Running with Docker
To build and spin up the complete stack with a local MongoDB container:
```bash
docker-compose up --build
```
* **Frontend**: [http://localhost:5173](http://localhost:5173)
* **Backend**: [http://localhost:5000](http://localhost:5000)

---

## 💡 Sandbox Credentials
Use these pre-seeded profiles on the login page for instant sandbox access:
* **Patient Portal**:
  * Email: `patient@mediscan.ai`
  * Password: `password123`
* **Doctor Portal**:
  * Email: `sarah.connor@mediscan.ai`
  * Password: `password123`
