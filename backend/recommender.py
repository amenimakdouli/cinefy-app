import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.metrics.pairwise import linear_kernel

# Cache global pour éviter de recalculer
df_movies = None
tfidf_matrix_desc = None
count_matrix_genre = None
cosine_sim_desc = None
cosine_sim_genre = None
indices = None

def reset_cache():
    global df_movies, tfidf_matrix_desc, count_matrix_genre, cosine_sim_desc, cosine_sim_genre, indices
    df_movies = None
    tfidf_matrix_desc = None
    count_matrix_genre = None
    cosine_sim_desc = None
    cosine_sim_genre = None
    indices = None

def load_data(db_engine):
    global df_movies, tfidf_matrix_desc, count_matrix_genre, cosine_sim_desc, cosine_sim_genre, indices

    df_movies = pd.read_sql("SELECT * FROM movie", db_engine)
    df_movies['overview'] = df_movies['overview'].fillna("")
    df_movies['genres'] = df_movies['genres'].fillna("")

    # TF-IDF pour l'overview (Description) - Reste nuancé
    tfidf_desc = TfidfVectorizer(stop_words='english')
    tfidf_matrix_desc = tfidf_desc.fit_transform(df_movies['overview'])
    cosine_sim_desc = linear_kernel(tfidf_matrix_desc, tfidf_matrix_desc)

    # CountVectorizer pour les genres (Plus permissif)
    # L'idée est : un seul genre commun suffit pour avoir un score > 0
    count_genre = CountVectorizer(stop_words='english', token_pattern=r'[^,]+')
    count_matrix_genre = count_genre.fit_transform(df_movies['genres'])
    cosine_sim_genre = linear_kernel(count_matrix_genre, count_matrix_genre)

    indices = pd.Series(df_movies.index, index=df_movies['title']).drop_duplicates()

def get_recommendations(title, db_engine, mode='description'):
    global df_movies, indices, cosine_sim_desc, cosine_sim_genre

    if df_movies is None or df_movies.empty:
        load_data(db_engine)

    if title not in indices:
        load_data(db_engine)
        if title not in indices:
            return f"Erreur : Le film '{title}' n'a pas été trouvé."

    idx = indices[title]
    if isinstance(idx, pd.Series):
        idx = idx.iloc[0]

    # Choisir la matrice de similitude selon le mode
    current_sim = cosine_sim_desc if mode == 'description' else cosine_sim_genre
    
    sim_scores = list(enumerate(current_sim[idx]))
    sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
    
    # On prend plus que 10 pour pouvoir filtrer par titre après
    sim_scores = sim_scores[1:25] 

    movie_indices = []
    titles_seen = {title} # Exclure le titre recherché

    for i, score in sim_scores:
        m_title = df_movies.iloc[i]['title']
        if m_title not in titles_seen:
            movie_indices.append(i)
            titles_seen.add(m_title)
        
        if len(movie_indices) >= 10:
            break

    return df_movies[['title', 'overview', 'release_date']].iloc[movie_indices].to_dict('records')
