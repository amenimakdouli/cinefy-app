import pytest
from app import app as flask_app, db as flask_db

@pytest.fixture(scope='session')
def app():
    """Instance de l'application Flask configurée pour les tests."""
    flask_app.config.update({
        "TESTING": True,
        "SQLALCHEMY_DATABASE_URI": "sqlite:///:memory:",
        "SQLALCHEMY_TRACK_MODIFICATIONS": False,
        "JWT_SECRET_KEY": "test-secret-key"
    })

    # On s'assure que le contexte de l'application est actif
    with flask_app.app_context():
        flask_db.create_all()
        yield flask_app
        flask_db.session.remove()
        flask_db.drop_all()

@pytest.fixture
def client(app):
    """Client de test Flask."""
    return app.test_client()

@pytest.fixture
def db(app):
    """Fixture pour accéder à la base de données de test."""
    return flask_db
