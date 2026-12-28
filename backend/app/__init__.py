import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy 
from flask_cors import CORS
from dotenv import load_dotenv # type: ignore

VIRUSTOTAL_API_KEY = os.getenv("VIRUSTOTAL_API_KEY")

load_dotenv()

db = SQLAlchemy()

def create_app():
    app = Flask(__name__, static_folder="static", static_url_path="/static")
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev')
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///app.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['UPLOAD_FOLDER'] = os.path.join(app.root_path, 'static', 'uploads')
    os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

    db.init_app(app)
    CORS(app)

    # attempt lightweight column adds for hackathon (SQLite only)
    with app.app_context():
        try:
            from sqlalchemy import text
            engine = db.get_engine()
            # check columns
            info = engine.execute(text("PRAGMA table_info(Product)")).fetchall() if 'sqlite' in app.config['SQLALCHEMY_DATABASE_URI'] else []
            existing = {row[1] for row in info} if info else set()
            alter_cmds = []
            if 'category' not in existing:
                alter_cmds.append("ALTER TABLE product ADD COLUMN category VARCHAR(100)")
            if 'price' not in existing:
                alter_cmds.append("ALTER TABLE product ADD COLUMN price FLOAT")
            if 'tags' not in existing:
                alter_cmds.append("ALTER TABLE product ADD COLUMN tags VARCHAR(500)")
            for cmd in alter_cmds:
                try:
                    engine.execute(text(cmd))
                except Exception:
                    pass
        except Exception:
            pass

    # register routes
    from .routes import bp as api_bp
    from .chatbot_routes import chatbot_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    app.register_blueprint(chatbot_bp, url_prefix='/api')

    return app
