from app import app, db
import os

print("--- Database Reset Tool ---")
print("This will DROP all tables and recreate them with the new schema.")
print("ALL DATA (Jusqu'a Users) WILL BE LOST. (Movies will be re-seeded if you run seed_db.py again)")

confirm = input("Type 'yes' to confirm: ")

if confirm.lower() == 'yes':
    with app.app_context():
        print("Dropping all tables...")
        db.drop_all()
        print("Creating new tables...")
        db.create_all()
        print("Database schema updated successfully!")
        print("Please run 'python seed_db.py' afterwards to restore movie data.")
else:
    print("Operation cancelled.")
