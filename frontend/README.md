# Cinefy - Full Stack Movie Platform

Welcome to **Cinefy**, a professional movie recommendation and management platform. This repository is organized as a monorepo containing both the frontend and backend services.

## 🏗️ Project Structure

- **/frontend**: Angular 18+ web application.
- **/backend**: Flask (Python) API with a content-based recommendation engine.
- **docker-compose.yml**: Orchestration for the entire stack (Frontend, Backend, PostgreSQL).

## � Quick Start (Docker)

To launch the entire application (including the database) in seconds:

```bash
docker-compose up --build
```

- **Frontend**: http://localhost
- **Backend API**: http://localhost/api (proxied via Nginx)

## �️ Individual Services

### Backend (Flask)
- Location: `./backend`
- Features: JWT Auth, SQLAlchemy, Scikit-learn recommendations, Isolated Pytests.
- [Read Backend README](./backend/README.md)

### Frontend (Angular)
- Location: `./frontend`
- Features: Reactive Forms, Standalone Components, Nginx integration.
- [Read Frontend README](./frontend/README.md)

---
*Developed by @amenimakdouli*
