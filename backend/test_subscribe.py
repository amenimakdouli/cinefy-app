from app import app, db, User

def test():
    with app.app_context():
        # Get the first user
        user = User.query.first()
        if not user:
            print("No user found")
            return
        
        print(f"Testing for user: {user.email}")
        print(f"Current is_premium: {getattr(user, 'is_premium', 'MISSING')}")
        
        try:
            user.is_premium = True
            db.session.commit()
            print("Successfully set is_premium to True")
            
            # Refresh and check
            db.session.refresh(user)
            print(f"Verified is_premium: {user.is_premium}")
            
            # Reset back for clean state if needed, or just leave it
            # user.is_premium = False
            # db.session.commit()
        except Exception as e:
            print(f"Error during update: {e}")

if __name__ == "__main__":
    test()
