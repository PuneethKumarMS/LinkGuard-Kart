import os
import uuid
from flask import Blueprint, request, jsonify, current_app, url_for, session
from werkzeug.utils import secure_filename
from .models import Product, User
from . import db
from .services.link_verifier import verify_link

bp = Blueprint('api', __name__)

ALLOWED_IMAGE_EXT = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_image(filename):
    if '.' not in filename:
        return False
    ext = filename.rsplit('.', 1)[1].lower()
    return ext in ALLOWED_IMAGE_EXT

def login_required(f):
    """Decorator to require login for certain routes"""
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return jsonify({'error': 'Login required'}), 401
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

# Authentication routes
@bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    email = data.get('email', '').strip()
    password = data.get('password', '').strip()

    if not username or not email or not password:
        return jsonify({'error': 'Username, email, and password are required'}), 400

    if len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters long'}), 400

    # Check if user already exists
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Username already exists'}), 400
    
    if User.query.filter_by(email=email).first():
        return jsonify({'error': 'Email already exists'}), 400

    # Create new user
    user = User(username=username, email=email)
    user.set_password(password)
    
    try:
        db.session.add(user)
        db.session.commit()
        
        # Log in the user
        session['user_id'] = user.id
        session['username'] = user.username
        
        return jsonify({
            'message': 'Registration successful',
            'user': user.to_dict()
        }), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed'}), 500

@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '').strip()

    if not username or not password:
        return jsonify({'error': 'Username and password are required'}), 400

    user = User.query.filter_by(username=username).first()
    
    if user and user.check_password(password):
        session['user_id'] = user.id
        session['username'] = user.username
        
        return jsonify({
            'message': 'Login successful',
            'user': user.to_dict()
        }), 200
    else:
        return jsonify({'error': 'Invalid username or password'}), 401

@bp.route('/logout', methods=['POST'])
def logout():
    session.clear()
    return jsonify({'message': 'Logout successful'}), 200

@bp.route('/user', methods=['GET'])
def get_current_user():
    if 'user_id' not in session:
        return jsonify({'error': 'Not logged in'}), 401
    
    user = User.query.get(session['user_id'])
    if not user:
        session.clear()
        return jsonify({'error': 'User not found'}), 401
    
    return jsonify({'user': user.to_dict()}), 200

@bp.route('/products', methods=['GET'])
def list_products():
    # pagination and optional filters
    page = int(request.args.get('page', 1))
    per_page = min(int(request.args.get('per_page', 24)), 48)
    category = request.args.get('category')
    q = Product.query.filter_by(verified=True)
    if category:
        q = q.filter(Product.category == category)
    q = q.order_by(Product.created_at.desc())
    items = q.paginate(page=page, per_page=per_page, error_out=False)
    out = [p.to_dict() for p in items.items]
    # build full image_url
    for p in out:
        if p.get('image_filename'):
            p['image_url'] = url_for('static', filename=f"uploads/{p['image_filename']}", _external=True)
        else:
            p['image_url'] = None
    return jsonify({
        'items': out,
        'page': page,
        'per_page': per_page,
        'total': items.total
    }), 200

@bp.route('/products/all', methods=['GET'])
def list_all():
    products = Product.query.order_by(Product.created_at.desc()).all()
    out = [p.to_dict() for p in products]
    for p in out:
        if p.get('image_filename'):
            p['image_url'] = url_for('static', filename=f"uploads/{p['image_filename']}", _external=True)
        else:
            p['image_url'] = None
    return jsonify(out), 200

@bp.route('/products', methods=['POST'])
@login_required
def create_product():
    try:
        name = request.form.get('name', '').strip()
        description = request.form.get('description', '').strip()
        purchase_link = request.form.get('purchase_link', '').strip()
        category = request.form.get('category', '').strip() or None
        price_raw = request.form.get('price', '').strip()
        tags = request.form.get('tags', '').strip() or None
        image = request.files.get('image')

        # Input validation
        if not name or not purchase_link:
            return jsonify({'error': 'Name and purchase_link are required'}), 400

        if len(name) > 200:
            return jsonify({'error': 'Product name must be less than 200 characters'}), 400

        if len(description) > 1000:
            return jsonify({'error': 'Description must be less than 1000 characters'}), 400

        # Validate URL format
        if not purchase_link.startswith(('http://', 'https://')):
            return jsonify({'error': 'Purchase link must start with http:// or https://'}), 400

        if len(purchase_link) > 1000:
            return jsonify({'error': 'Purchase link must be less than 1000 characters'}), 400

        # Save image
        image_filename = None
        if image:
            filename = secure_filename(image.filename) # type: ignore
            if not allowed_image(filename):
                return jsonify({'error': 'Image type not allowed. Only PNG, JPG, JPEG, GIF, and WebP are supported'}), 400
            
            # Check file size (5MB limit)
            if hasattr(image, 'content_length') and image.content_length > 5 * 1024 * 1024:
                return jsonify({'error': 'Image file too large. Maximum size is 5MB'}), 400
            
            unique = f"{uuid.uuid4().hex}_{filename}"
            upload_path = os.path.join(current_app.config['UPLOAD_FOLDER'], unique)
            try:
                image.save(upload_path)
                image_filename = unique
            except Exception as e:
                return jsonify({'error': 'Failed to save image file'}), 500

        # run verification
        google_key = os.getenv('GOOGLE_SAFE_BROWSING_KEY') or None
        vt_key = os.getenv('VIRUSTOTAL_API_KEY') or None

        try:
            ok, reason, meta = verify_link(purchase_link, google_key=google_key, vt_key=vt_key)
        except Exception as e:
            return jsonify({'error': 'Link verification service temporarily unavailable'}), 500

        # convert price
        price = None
        if price_raw:
            try:
                price = float(price_raw)
                if price < 0:
                    return jsonify({'error': 'Price must be a positive number'}), 400
            except ValueError:
                return jsonify({'error': 'Price must be a valid number'}), 400

        # Validate category
        valid_categories = ['Electronics', 'Fashion', 'Books', 'Home', 'Toys', 'Other']
        if category and category not in valid_categories:
            category = 'Other'

        product = Product(
            name=name,
            description=description,
            image_filename=image_filename,
            purchase_link=purchase_link,
            verified=ok,
            verify_reason=None if ok else reason,
            extracted_title=(meta.get('title') if meta else None),
            category=category,
            price=price,
            tags=tags
        )
        
        db.session.add(product)
        db.session.commit()

        if ok:
            return jsonify({
                'message': 'Product uploaded and verified successfully', 
                'product': product.to_dict()
            }), 201
        else:
            return jsonify({
                'error': 'Link verification failed', 
                'reason': reason, 
                'product': product.to_dict()
            }), 400

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'An unexpected error occurred while processing your request'}), 500

@bp.route('/stats', methods=['GET'])
@login_required
def stats():
    verified_count = Product.query.filter_by(verified=True).count()
    blocked_count = Product.query.filter_by(verified=False).count()
    # top categories
    from sqlalchemy import func
    rows = db.session.query(Product.category, func.count(Product.id)).group_by(Product.category).all()
    category_counts = [
        { 'category': r[0], 'count': int(r[1]) }
        for r in rows if r[0] is not None
    ]
    return jsonify({
        'verified_count': verified_count,
        'blocked_count': blocked_count,
        'category_counts': category_counts
    }), 200
