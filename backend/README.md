# Cinefy Backend - Movie Recommendation API

This is the backend API for the Cinefy movie platform, built with Flask, SQLAlchemy, and PostgreSQL. It includes a content-based recommendation engine and a complete user management system.

## 🚀 Key Features

- **Authentication**: JWT-based security for users and admins.
- **Movie Management**: Complete CRUD for movies with categories and search.
- **Recommendation Engine**: Content-based filtering using descriptions and genres.
- **Subscription System**: Premium access management for exclusive content.
- **Dockerized**: Easy deployment with Docker and Docker Compose.
- **Isolated Testing**: Comprehensive unit tests using an in-memory SQLite database.

## 🛠️ Technology Stack

- **Framework**: Flask (Python)
- **Database**: PostgreSQL (Production) / SQLite (Testing)
- **ORM**: SQLAlchemy
- **Analysis**: Pandas, Scikit-learn (TF-IDF Vectorization)
- **Security**: Flask-JWT-Extended, Werkzeug security

## 📦 Installation

### Manual Setup
1. Clone the repository.
2. Create a virtual environment: `python -m venv venv`.
3. Install dependencies: `pip install -r requirements.txt`.
4. Configure `.env` with your credentials.

### Using Docker
```bash
docker-compose up --build
```

## 🧪 Testing

Run isolated unit tests:
```bash
.\venv\Scripts\python -m pytest
```

---
*Developed by @amenimakdouli*
