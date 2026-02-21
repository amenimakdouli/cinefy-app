from app import app, db, User
import os

with app.app_context():
    admin_email = "admin@movieapp.com"
    admin = User.query.filter_by(email=admin_email).first()
    if admin:
        admin.set_password("admin123")
        db.session.commit()
        print(f"Password for {admin_email} has been reset to admin123")
    else:
        print(f"Admin user {admin_email} not found. Creating it...")
        from app import User
        new_admin = User(
            first_name="Super",
            last_name="Admin",
            email=admin_email,
            is_admin=True
        )
        new_admin.set_password("admin123")
        db.session.add(new_admin)
        db.session.commit()
        print(f"Admin user {admin_email} created with password admin123")
