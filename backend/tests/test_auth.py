import pytest

def test_register(client):
    """Test de la création d'un compte utilisateur."""
    response = client.post('/api/register', json={
        "firstName": "Test",
        "lastName": "User",
        "email": "test_auth@example.com",
        "password": "password123"
    })
    assert response.status_code == 201
    assert "succès" in response.get_json()['msg']

def test_login(client):
    """Test de la connexion utilisateur."""
    # On enregistre d'abord
    client.post('/api/register', json={
        "firstName": "Login",
        "lastName": "User",
        "email": "login_test@example.com",
        "password": "password123"
    })
    
    # On tente de se connecter
    response = client.post('/api/login', json={
        "email": "login_test@example.com",
        "password": "password123"
    })
    assert response.status_code == 200
    data = response.get_json()
    assert "access_token" in data
    assert data['user']['email'] == "login_test@example.com"

def test_login_invalid(client):
    """Test de connexion avec des identifiants invalides."""
    response = client.post('/api/login', json={
        "email": "wrong@example.com",
        "password": "wrongpassword"
    })
    assert response.status_code == 401
    assert "incorrect" in response.get_json()['msg']
