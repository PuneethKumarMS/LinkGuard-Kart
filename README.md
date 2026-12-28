# LinkGuard Kart Platform

An advanced e-commerce link verification web application built for the SIT HACKATHON 2025. This platform ensures user safety by verifying product links from trusted e-commerce platforms before they're shared.

## 🚀 Features

### Core Functionality
- **Link Verification**: Automatically verifies product links from trusted e-commerce platforms
- **Malware Detection**: Integrates with VirusTotal API for malicious content detection
- **User Authentication**: Secure registration and login system
- **Product Management**: Upload, categorize, and manage verified products
- **AI Assistant**: Gemini-powered chatbot for user assistance

### Trusted Platforms
- Amazon (amazon.in, amazon.com)
- Flipkart
- Myntra
- Ajio
- Meesho
- Snapdeal
- Tata CLiQ
- Croma
- Nykaa
- BigBasket
- Grofers
- Paytm Mall

### Safety Features
- Domain whitelist verification
- URL structure validation
- Malware scanning via VirusTotal
- Private IP blocking
- SSRF protection

## 🛠️ Tech Stack

### Frontend
- **React 19** with Vite
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **React Router** for navigation
- **Axios** for API calls
- **React Toastify** for notifications

### Backend
- **Flask** with SQLAlchemy
- **SQLite** database (production-ready for PostgreSQL)
- **BeautifulSoup** for web scraping
- **Requests** for HTTP calls
- **Flask-CORS** for cross-origin requests

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.8+
- Git

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
```bash
# Windows
venv\Scripts\activate

# macOS/Linux
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Set up environment variables:
Create a `.env` file in the backend directory:
```env
SECRET_KEY=your-secret-key-here
DATABASE_URL=sqlite:///app.db
VIRUSTOTAL_API_KEY=your-virustotal-api-key-here
GOOGLE_SAFE_BROWSING_KEY=your-google-safe-browsing-key-here
GEMINI_API_KEY=your-gemini-api-key-here
```

6. Initialize the database:
```bash
python manage.py
```

7. Run the backend server:
```bash
python manage.py runserver
```

The backend will be available at `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 🔧 Configuration

### API Keys (Optional)

While the application works without API keys, adding them enhances security:

1. **VirusTotal API**: Get your free API key from [VirusTotal](https://www.virustotal.com/)
2. **Google Safe Browsing**: Get your API key from [Google Cloud Console](https://console.cloud.google.com/)
3. **Gemini API**: Get your API key from [Google AI Studio](https://makersuite.google.com/)

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `SECRET_KEY` | Flask secret key for sessions | Yes | `dev` |
| `DATABASE_URL` | Database connection string | No | `sqlite:///app.db` |
| `VIRUSTOTAL_API_KEY` | VirusTotal API key | No | None |
| `GOOGLE_SAFE_BROWSING_KEY` | Google Safe Browsing API key | No | None |
| `GEMINI_API_KEY` | Gemini API key for chatbot | No | None |

## 🚀 Deployment

### Production Deployment

1. **Backend Deployment**:
   - Use a production WSGI server like Gunicorn
   - Set up a PostgreSQL database
   - Configure environment variables
   - Set up reverse proxy with Nginx

2. **Frontend Deployment**:
   - Build the production bundle: `npm run build`
   - Deploy to a static hosting service like Vercel, Netlify, or AWS S3

### Docker Deployment (Optional)

Create a `docker-compose.yml` file:

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - SECRET_KEY=your-secret-key
      - DATABASE_URL=postgresql://user:password@db:5432/linkverified
    depends_on:
      - db

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - backend

  db:
    image: postgres:13
    environment:
      - POSTGRES_DB=linkverified
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

## 📱 Usage

### For Users

1. **Registration**: Create an account with username, email, and password
2. **Login**: Access your dashboard and product management features
3. **Upload Products**: Add products with images, descriptions, and purchase links
4. **Link Verification**: The system automatically verifies links for safety
5. **Browse Products**: View verified products from trusted platforms
6. **AI Assistant**: Get help with safety tips and platform usage

### For Developers

1. **API Endpoints**: RESTful API for all operations
2. **Authentication**: Session-based authentication
3. **Error Handling**: Comprehensive error handling and validation
4. **Logging**: Built-in logging for debugging
5. **Testing**: Unit tests for critical functionality

## 🔒 Security Features

- **Input Validation**: Comprehensive validation for all user inputs
- **SQL Injection Protection**: SQLAlchemy ORM prevents SQL injection
- **XSS Protection**: Proper input sanitization and output encoding
- **CSRF Protection**: Built-in CSRF protection
- **File Upload Security**: Secure file handling with type validation
- **Rate Limiting**: Built-in rate limiting for API endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -am 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🏆 SIT MANGLORE HACKATHON

This project was developed during the SRINATHON 2.0 hackathon at Managalore SIT college, focusing on making e-commerce safer and more secure for Indian consumers.

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the documentation in the About section of the application

## 🔄 Updates

### Version 1.0.0
- Initial release with core functionality
- Link verification system
- User authentication
- Product management
- AI assistant integration
- Responsive design
- Dark mode support

---

**Made with ❤️ SRINATHON 2.O 2025**
