from app import create_app, db
from app.models import Product
import os

app = create_app()

# Create DB tables if not exist (simple approach for hackathon)
with app.app_context():
    db.create_all()

if __name__ == "__main__":
    # debug True for hackathon; set False in production
    app.run(host="0.0.0.0", port=5000, debug=True)
