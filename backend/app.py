from flask import Flask, request, jsonify, send_from_directory
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import create_access_token, jwt_required, JWTManager, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import os
import pandas as pd
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# --- CONFIGURATION DE L'APPLICATION ---
app = Flask(__name__)
CORS(app)

# --- CONFIGURATION DE LA BASE DE DONNÉES ---
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///movies.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# --- CONFIGURATION DE L'AUTHENTIFICATION JWT ---
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'default-secret-key')
from datetime import timedelta
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=30) # Long duration for dev/demo

# Initialisation des extensions
db = SQLAlchemy(app)
jwt = JWTManager(app)

# Configuration des Uploads
UPLOAD_FOLDER = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# --- MODÈLES DE DONNÉES ---
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(150), nullable=False)
    last_name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    
    phone = db.Column(db.String(20), nullable=True)
    address = db.Column(db.String(255), nullable=True)
    city = db.Column(db.String(100), nullable=True)
    country = db.Column(db.String(100), nullable=True)
    
    is_admin = db.Column(db.Boolean, default=False)
    is_premium = db.Column(db.Boolean, default=False)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "firstName": self.first_name,
            "lastName": self.last_name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "city": self.city,
            "country": self.country,
            "isAdmin": self.is_admin,
            "isPremium": self.is_premium
        }

class Movie(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(500), nullable=False)
    overview = db.Column(db.Text, nullable=True)
    poster_path = db.Column(db.String(500), nullable=True)
    popularity = db.Column(db.Float, nullable=True)
    release_date = db.Column(db.String(20), nullable=True)
    
    # New Field: Premium Content
    is_premium = db.Column(db.Boolean, default=False)
    genres = db.Column(db.String(500), nullable=True)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "overview": self.overview,
            "poster_path": self.poster_path,
            "popularity": self.popularity,
            "release_date": self.release_date,
            "isPremium": self.is_premium,
            "genres": self.genres
        }

# --- ROUTES DE L'API ---

@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    if User.query.filter_by(email=data.get('email')).first():
        return jsonify({"msg": "Cette adresse email est déjà utilisée"}), 400

    new_user = User(
        first_name=data.get('firstName'),
        last_name=data.get('lastName'),
        email=data.get('email')
    )
    new_user.set_password(data.get('password'))
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"msg": "Utilisateur créé avec succès"}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    user = User.query.filter_by(email=data.get('email')).first()

    if user and user.check_password(data.get('password')):
        access_token = create_access_token(identity=user.email)
        return jsonify(access_token=access_token, user=user.to_dict())

    return jsonify({"msg": "Email ou mot de passe incorrect"}), 401

@app.route('/api/profile', methods=['GET'])
@jwt_required()
def get_profile():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user: return jsonify({"msg": "Utilisateur non trouvé"}), 404
    return jsonify(user.to_dict())

@app.route('/api/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user: return jsonify({"msg": "Utilisateur non trouvé"}), 404
    
    data = request.get_json()
    user.phone = data.get('phone', user.phone)
    user.address = data.get('address', user.address)
    user.city = data.get('city', user.city)
    user.country = data.get('country', user.country)
    
    db.session.commit()
    return jsonify(user.to_dict())

@app.route('/api/subscribe', methods=['POST'])
@jwt_required()
def subscribe_premium():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user:
        return jsonify({"msg": "Utilisateur non trouvé"}), 404
        
    user.is_premium = True
    db.session.commit()
    return jsonify({"msg": "Félicitations ! Vous êtes maintenant un utilisateur Premium.", "user": user.to_dict()})

# --- ROUTES FILMS (CRUD) ---

@app.route('/api/movies', methods=['GET'])
def get_movies():
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    pagination = Movie.query.order_by(Movie.popularity.desc().nullslast()).paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        "movies": [movie.to_dict() for movie in pagination.items],
        "total": pagination.total,
        "pages": pagination.pages,
        "current_page": page
    })

@app.route('/api/movies/<int:id>', methods=['GET'])
def get_movie(id):
    movie = Movie.query.get_or_404(id)
    return jsonify(movie.to_dict())

@app.route('/api/movies', methods=['POST'])
@jwt_required()
def add_movie():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user or not user.is_admin:
        return jsonify({"msg": "Accès refusé. Admin requis."}), 403

    data = request.get_json()
    new_movie = Movie(
        title=data.get('title'),
        overview=data.get('overview'),
        poster_path=data.get('poster_path'),
        popularity=data.get('popularity', 0),
        release_date=data.get('release_date'),
        is_premium=data.get('isPremium', False),
        genres=data.get('genres')
    )
    db.session.add(new_movie)
    db.session.commit()
    
    # Refresh recommendation cache
    from recommender import reset_cache
    reset_cache()
    
    return jsonify(new_movie.to_dict()), 201

@app.route('/api/movies/<int:id>', methods=['PUT'])
@jwt_required()
def update_movie(id):
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user or not user.is_admin:
        return jsonify({"msg": "Accès refusé. Admin requis."}), 403

    movie = Movie.query.get_or_404(id)
    data = request.get_json()
    
    movie.title = data.get('title', movie.title)
    movie.overview = data.get('overview', movie.overview)
    movie.poster_path = data.get('poster_path', movie.poster_path)
    movie.popularity = data.get('popularity', movie.popularity)
    movie.release_date = data.get('release_date', movie.release_date)
    movie.is_premium = data.get('isPremium', movie.is_premium)
    movie.genres = data.get('genres', movie.genres)
    
    db.session.commit()
    
    # Refresh recommendation cache
    from recommender import reset_cache
    reset_cache()
    
    return jsonify(movie.to_dict())

@app.route('/api/movies/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_movie(id):
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user or not user.is_admin:
        return jsonify({"msg": "Accès refusé. Admin requis."}), 403

    movie = Movie.query.get_or_404(id)
    db.session.delete(movie)
    db.session.commit()
    
    # Refresh recommendation cache
    from recommender import reset_cache
    reset_cache()
    
    return jsonify({"msg": "Film supprimé"})

@app.route('/api/movies/categories', methods=['GET'])
def get_movies_by_categories():
    # Define categories to fetch
    categories = ['Action', 'Comedy', 'Drama', 'Animation', 'Horror', 'Romance']
    result = {}
    
    for cat in categories:
        movies = Movie.query.filter(Movie.genres.like(f'%{cat}%')).order_by(Movie.popularity.desc()).limit(15).all()
        if movies:
            result[cat] = [m.to_dict() for m in movies]
            
    # Add "Latest Releases" as a special category
    latest = Movie.query.order_by(Movie.release_date.desc()).limit(15).all()
    if latest:
        result['Latest Releases'] = [m.to_dict() for m in latest]
        
    return jsonify(result)

@app.route('/api/movies/popular', methods=['GET'])
def popular_movies():
    movies = Movie.query.order_by(Movie.popularity.desc().nullslast()).limit(20).all()
    return jsonify([m.to_dict() for m in movies])

@app.route('/api/movies/search', methods=['GET'])
def search_movie():
    title = request.args.get('title')
    if not title:
        return jsonify({"msg": "Le paramètre 'title' est manquant"}), 400
    
    # Simple case-insensitive search
    movie = Movie.query.filter(Movie.title.ilike(f"%{title}%")).first()
    if not movie:
        return jsonify({"msg": "Film non trouvé"}), 404
        
    return jsonify(movie.to_dict())

# --- ADMIN USER MANAGEMENT ---
@app.route('/api/admin/users', methods=['GET'])
@jwt_required()
def get_all_users():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user or not user.is_admin:
        return jsonify({"msg": "Accès refusé."}), 403
    
    users = User.query.all()
    return jsonify([u.to_dict() for u in users])

@app.route('/api/admin/users/<int:id>', methods=['DELETE'])
@jwt_required()
def delete_user(id):
    current_user_email = get_jwt_identity()
    admin = User.query.filter_by(email=current_user_email).first()
    if not admin or not admin.is_admin:
        return jsonify({"msg": "Accès refusé."}), 403
    
    user_to_delete = User.query.get_or_404(id)
    if user_to_delete.id == admin.id:
        return jsonify({"msg": "Vous ne pouvez pas vous supprimer vous-même."}), 400

    db.session.delete(user_to_delete)
    db.session.commit()
    return jsonify({"msg": "Utilisateur supprimé"})

@app.route('/api/admin/users/<int:id>', methods=['PUT'])
@jwt_required()
def update_user_admin(id):
    current_user_email = get_jwt_identity()
    admin = User.query.filter_by(email=current_user_email).first()
    if not admin or not admin.is_admin:
        return jsonify({"msg": "Accès refusé."}), 403

    user = User.query.get_or_404(id)
    data = request.get_json()
    
    # Update fields
    user.first_name = data.get('firstName', user.first_name)
    user.last_name = data.get('lastName', user.last_name)
    user.email = data.get('email', user.email)
    
    # Handle Role Update (Safe: ensure current admin cannot demote themselves accidentally via this loop if not careful, but basic logic suffices)
    if 'isAdmin' in data:
        if user.id == admin.id and data['isAdmin'] is False:
             return jsonify({"msg": "Vous ne pouvez pas retirer vos propres droits d'admin."}), 400
        user.is_admin = data['isAdmin']

    db.session.commit()
    return jsonify(user.to_dict())

# --- RECOMMANDATION ---
from recommender import get_recommendations

@app.route('/api/recommendations', methods=['GET'])
@jwt_required()
def recommend():
    movie_title = request.args.get('movie')
    mode = request.args.get('mode', 'description') # 'description' or 'genre'
    if not movie_title:
        return jsonify({"msg": "Le paramètre 'movie' est manquant"}), 400
    
    recommendations = get_recommendations(movie_title, db.engine, mode=mode)
    
    if isinstance(recommendations, str):
        return jsonify({"error": recommendations}), 404
        
    # Enrich with premium status, ID and poster path
    enriched = []
    for rec in recommendations:
        m = Movie.query.filter_by(title=rec['title']).first()
        if m:
            movie_data = m.to_dict()
            # Merge with the recommendation (which has 'title', 'overview', 'release_date')
            # The database data is more reliable for everything else
            enriched.append(movie_data)
        else:
            rec['isPremium'] = False
            rec['id'] = None
            enriched.append(rec)
    
    return jsonify(enriched)

# --- GESTION DES FICHIERS (UPLOADS) ---

@app.route('/api/upload', methods=['POST'])
@jwt_required()
def upload_file():
    current_user_email = get_jwt_identity()
    user = User.query.filter_by(email=current_user_email).first()
    if not user or not user.is_admin:
        return jsonify({"msg": "Accès refusé. Admin requis."}), 403

    if 'file' not in request.files:
        print("DEBUG: No file part in request.files")
        return jsonify({"msg": "Aucun fichier envoyé (partie 'file' manquante)"}), 400
    
    file = request.files['file']
    if file.filename == '':
        print("DEBUG: Empty filename")
        return jsonify({"msg": "Nom de fichier vide"}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        import time
        filename = f"{int(time.time())}_{filename}"
        file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
        
        return jsonify({"url": f"http://127.0.0.1:5000/uploads/{filename}"}), 201
    
    print(f"DEBUG: File extension not allowed: {file.filename}")
    return jsonify({"msg": f"Type de fichier non autorisé: {file.filename}"}), 400

@app.route('/uploads/<filename>')
def uploaded_file(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)