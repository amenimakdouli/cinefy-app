import pytest

def test_subscribe_premium(client):
    """Test du passage au statut Premium."""
    # 1. Créer un utilisateur et se connecter
    email = "premium@example.com"
    password = "password123"
    client.post('/api/register', json={
        "firstName": "Premium",
        "lastName": "User",
        "email": email,
        "password": password
    })
    
    login_res = client.post('/api/login', json={
        "email": email,
        "password": password
    })
    token = login_res.get_json()['access_token']
    headers = {'Authorization': f'Bearer {token}'}

    # 2. Vérifier statut initial (isPremium: False)
    profile_res = client.get('/api/profile', headers=headers)
    assert profile_res.get_json()['isPremium'] is False

    # 3. Souscrire au premium
    sub_res = client.post('/api/subscribe', headers=headers)
    assert sub_res.status_code == 200
    assert "Premium" in sub_res.get_json()['msg']

    # 4. Vérifier nouveau statut (isPremium: True)
    profile_updated = client.get('/api/profile', headers=headers)
    assert profile_updated.get_json()['isPremium'] is True

def test_subscribe_unauthorized(client):
    """Test de souscription sans être connecté."""
    response = client.post('/api/subscribe')
    assert response.status_code == 401
