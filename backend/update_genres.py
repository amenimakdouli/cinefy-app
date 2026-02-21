import pandas as pd
from app import app, db, Movie
import os
import json
import ast

def update_genres():
    csv_file = 'movies_metadata.csv'
    if not os.path.exists(csv_file):
        print(f"Error: {csv_file} not found.")
        return

    print("Loading genres from CSV...")
    try:
        # Load only necessary columns for speed
        df = pd.read_csv(csv_file, low_memory=False, usecols=['title', 'genres'])
        
        # Function to extract names from genre string "[{'id': ..., 'name': 'Action'}, ...]"
        def extract_genres(genre_str):
            try:
                # The CSV uses string representation of list of dicts
                genres_list = ast.literal_eval(genre_str)
                return ", ".join([g['name'] for g in genres_list])
            except:
                return ""

        df['genres_clean'] = df['genres'].apply(extract_genres)
        
        # Create a mapping for quick lookup
        genre_map = pd.Series(df.genres_clean.values, index=df.title).to_dict()

        with app.app_context():
            # Apply ALTER TABLE if column doesn't exist (SQLite simple way)
            try:
                db.session.execute(db.text("ALTER TABLE movie ADD COLUMN genres VARCHAR(500)"))
                db.session.commit()
                print("Added 'genres' column to 'movie' table.")
            except Exception as e:
                print("Column 'genres' may already exist or error:", e)

            movies = Movie.query.all()
            count = 0
            for movie in movies:
                if movie.title in genre_map:
                    movie.genres = genre_map[movie.title]
                    count += 1
            
            db.session.commit()
            print(f"Successfully updated genres for {count} movies.")

    except Exception as e:
        print(f"Error updating genres: {e}")

if __name__ == '__main__':
    update_genres()
