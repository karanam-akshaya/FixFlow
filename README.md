# 🚀 FixFlow – Complaint Management System

**FixFlow** is a full-stack complaint management platform designed to simplify communication between organizations and their clients.

The platform provides separate portals for organizations and clients, allowing organizations to receive, manage, and track complaints while clients can register with an organization and submit complaints easily.

## 🌟 Features

### 🏢 Organization Portal

- Organization registration and login.
- Automatic generation of a unique Organization ID.
- Share Organization ID with clients.
- View all complaints submitted to the organization.
- Access client information, including name and email.
- View complaint category and current status.
- Read complete complaint descriptions when needed.
- Manage complaint statuses.

### 👤 Client Portal

- Client self-registration using an Organization ID.
- Client login.
- Submit complaints to registered organizations.
- Provide complaint details and select a category.
- View submitted complaints and their status.

### 📋 Complaint Management

- Centralized complaint management.
- Organization-specific complaint handling.
- Complaint categorization.
- Complaint status tracking.
- Separate organization and client experiences.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| JavaScript | Frontend functionality |
| CSS | UI design and styling |
| Java | Backend development |
| Spring Boot | REST API development |
| MySQL | Database management |
| Maven | Backend dependency management |

## 📂 Project Structure

```text
FixFlow/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── package.json
│   └── ...
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   └── ...
│
└── README.md
```

## ⚙️ Installation and Setup

Follow these steps to run FixFlow locally.

### 1. Clone the Repository

```bash
git clone https://github.com/karanam-akshaya/FixFlow.git
```

Navigate into the project:

```bash
cd FixFlow
```

### 2. Frontend Setup

Navigate to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will generally be available at:

```text
http://localhost:5173
```

### 3. Backend Setup

Open another terminal and navigate to the backend folder:

```bash
cd FixFlow/backend
```

Run the Spring Boot application using Maven:

```bash
mvn spring-boot:run
```

Alternatively, run the main Spring Boot application class from your IDE.

### 4. Database Configuration

- Install and start MySQL.
- Create the database required by the application.
- Configure your database URL, username, and password in the backend configuration.
- Keep database credentials outside the public source code.

## 🔄 Application Workflow

**Organization Workflow**

1. Register an organization.
2. Log in to the organization portal.
3. Receive a unique Organization ID.
4. Share the Organization ID with clients.
5. View complaints submitted by clients.
6. Read complaint descriptions and manage complaint statuses.

**Client Workflow**

1. Register using an Organization ID.
2. Log in to the client portal.
3. Submit a complaint.
4. View submitted complaints.
5. Track complaint status.

## 🔮 Future Enhancements

The following features are planned for future development:

- AI-powered complaint analysis.
- Automatic complaint categorization.
- AI-based complaint priority detection.
- AI-generated complaint response suggestions.
- Email notifications for complaint updates.
- Advanced complaint analytics dashboard.
- Organization performance reports.

*Note: AI integration is a planned enhancement and is not currently implemented.*

## 🎯 Project Objective

The objective of FixFlow is to provide an organized and efficient complaint management solution that improves communication between organizations and their clients.

By bringing complaint submission, tracking, and management into a single platform, FixFlow aims to make the complaint-handling process more transparent and convenient.

## 👩‍💻 Developer

**Akshaya Karanam**

B.Tech – Computer Science and Engineering

## 📌 Project Information

- **Project Name:** FixFlow
- **Project Type:** Full-Stack Web Application
- **Frontend:** React.js
- **Backend:** Java Spring Boot
- **Database:** MySQL
- **AI Integration:** Planned

---

⭐ **FixFlow – Making Complaint Management Simpler and More Organized.**
