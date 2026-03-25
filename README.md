# 🚢 ShipStack — Mini Platform as a Service (PaaS)

ShipStack is a full-stack platform engineering project that simulates how modern PaaS systems like Heroku and Render work under the hood.

It enables users to **deploy, manage, monitor, and debug containerized applications on Kubernetes** through a secure and intuitive web dashboard — like commanding your own fleet across a distributed ocean of infrastructure.

---

## ⚓ Key Features

- 🔐 **Authentication**
  - JWT-based login and registration
  - User-isolated environments

- 🚀 **App Deployment**
  - Deploy apps using Docker images
  - Automatic Kubernetes resource creation

- ⚙️ **Lifecycle Management**
  - Start, stop, scale, and delete applications
  - Real-time status from Kubernetes instead of the database

- 📜 **Logs**
  - Fetch live logs directly from Kubernetes pods
  - Intelligent handling of failing and running workloads

- 📊 **Monitoring**
  - Integrated with Prometheus and Grafana
  - CPU, memory, replica, and restart visibility

- 🎨 **Frontend Dashboard**
  - Clean UI with animations
  - Live status updates
  - Logs modal and metrics integration

- ⚙️ **CI/CD Integration**
  - GitHub-based version control workflow
  - Project structured for automated build, containerization, and deployment
  - Release-oriented development with versioned milestones such as **v1.0**

---

## 🏗️ Architecture Overview

ShipStack follows a production-inspired architecture where the database stores only metadata, while Kubernetes manages the live runtime state.

Browser → React Frontend → Spring Boot Backend → Kubernetes Cluster
↘
Prometheus → Grafana

- **Frontend:** A high-performance React dashboard styled with Tailwind CSS and enhanced with Framer Motion for a fluid user experience.
- **Backend:** A robust Spring Boot API using Spring Security for authentication and the Kubernetes Java Client for cluster orchestration.
- **Infrastructure:** A containerized platform using PostgreSQL for metadata and a Prometheus/Grafana stack for external observability.

---

## 🧱 Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React (Vite), Tailwind CSS, Framer Motion |
| Backend | Java 21, Spring Boot, Spring Security (JWT), Kubernetes Java Client |
| Database | PostgreSQL |
| DevOps | Docker, Kubernetes, Prometheus, Grafana |

---

## 🌊 Highlights

- Multi-tenant system using **namespace isolation per user**
- Real Kubernetes workload orchestration, not mocked simulations
- Production-grade engineering concepts:
  - Resource limits for CPU and memory
  - Runtime state reconciliation from Kubernetes
  - External observability stack
- Clean separation of concerns across UI, API, and orchestration layers
- Designed as a **mini internal developer platform**

---

## 🧭 Roadmap & Future Vision

- **CI/CD Integration:** Automated pipelines via GitHub Actions
- **Self-Hosting:** Dockerizing the ShipStack platform itself for deployment on Kubernetes
- **Advanced Routing:** Ingress-based routing for a cleaner production deployment model
- **Platform Enhancements:** Continued improvements around observability, deployment flow, and developer experience

---

## 🏁 Version

**v1.0 — Core Platform Complete**

Includes:

- Authentication
- Deployment lifecycle
- Logs
- Monitoring integration
- Frontend dashboard
- CI/CD-ready project structure

---

## 👨‍💻 Author

**Aditya Prasad**

- GitHub: https://github.com/YOUR_USERNAME
- LinkedIn: YOUR_LINKEDIN_URL

---

## ⚓ Final Note

ShipStack is not just a CRUD application — it is a **mini platform engineering system** that demonstrates how modern backend systems, DevOps practices, and Kubernetes orchestration come together to power real-world deployment platforms.

**ShipStack v1.0 — Navigating applications from a single command deck.**
