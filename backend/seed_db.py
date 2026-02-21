import pandas as pd
from app import app, db, Movie, User
import os
import random

def seed_movies():
    # Only seed if database is empty
    if Movie.query.first():
        print("Database already contains movies. Skipping seed.")
        return

    csv_file = 'movies_metadata.csv'
    if not os.path.exists(csv_file):
        print(f"Error: {csv_file} not found.")
        return

    print("Loading movies from CSV...")
    try:
        df = pd.read_csv(csv_file, low_memory=False)
        
        # Preprocessing similar to recommender.py
        df['overview'] = df['overview'].fillna('')
        df['popularity'] = pd.to_numeric(df['popularity'], errors='coerce')
        df['release_date'] = pd.to_datetime(df['release_date'], errors='coerce').dt.strftime('%Y-%m-%d')
        
        # Filter for quality
        df = df.dropna(subset=['title', 'poster_path'])
        
        # Add Premium Flag (Random 20%)
        # df['is_premium'] = [random.random() < 0.2 for _ in range(len(df))]
        
        movies_to_add = []
        for index, row in df.iterrows():
            is_premium = random.random() < 0.2
            
            # Clean poster path
            pp = row['poster_path']
            if not isinstance(pp, str): pp = ""
            if not pp.startswith('http'): pp = f"https://image.tmdb.org/t/p/w500{pp}"

            movie = Movie(
                title=row['title'],
                overview=row['overview'],
                poster_path=pp,
                popularity=row['popularity'],
                release_date=str(row['release_date']),
                is_premium=is_premium
            )
            movies_to_add.append(movie)

            # Limit to 2000 for performance if needed, or remove limit
            if len(movies_to_add) >= 2000:
                 break

        print(f"Adding {len(movies_to_add)} movies to database...")
        db.session.bulk_save_objects(movies_to_add)
        db.session.commit()
        print("Movies seeded successfully!")
        
    except Exception as e:
        print(f"Error seeding database: {e}")

def seed_admin():
    # Check if admin exists
    admin_email = "admin@movieapp.com"
    if not User.query.filter_by(email=admin_email).first():
        print("Creating default Admin user...")
        admin = User(
            first_name="Super",
            last_name="Admin",
            email=admin_email,
            is_admin=True
        )
        admin.set_password("admin123")
        db.session.add(admin)
        db.session.commit()
        print(f"Admin created: {admin_email} / admin123")
    else:
        print("Admin user already exists.")

if __name__ == '__main__':
    with app.app_context():
        # Ensure tables exist
        db.create_all()
        seed_movies()
        seed_admin()
