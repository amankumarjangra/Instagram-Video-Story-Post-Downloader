# Instagram Reels & Posts Downloader

A modern web application for downloading Instagram Reels and Posts using Python FastAPI backend and vanilla JavaScript frontend.

## Features

- ✅ Download Instagram Reels and Posts
- ✅ Modern, responsive UI with dark/light mode
- ✅ Multiple media support (carousel posts)
- ✅ Metadata extraction (username, caption, date)
- ✅ Streaming downloads
- ✅ Download history (local storage)
- ✅ Copy captions to clipboard
- ✅ Rate limiting and security
- ✅ Docker support

## Tech Stack

- **Backend**: Python 3.10+, FastAPI, Instaloader, httpx
- **Frontend**: HTML, TailwindCSS, JavaScript
- **Deployment**: Docker, uvicorn ASGI server

## Project Structure

```
project-root/
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── routes/
│   │   │   └── download.py
│   │   ├── services/
│   │   │   └── scraper.py
│   │   └── utils/
│   │       └── validators.py
│   ├── requirements.txt
│   └── .env
├── Dockerfile
├── docker-compose.yml
└── README.md
```

## Setup & Installation

### Local Development

1. **Clone or download the project**

2. **Backend Setup**
   ```bash
   cd backend
   pip install -r requirements.txt
   ```

3. **Environment Variables**
   Create `backend/.env` file:
   ```
   INSTAGRAM_USERNAME=your_username
   INSTAGRAM_PASSWORD=your_password
   SESSION_FILE=path/to/session/file
   ```

4. **Run Backend**
   ```bash
   cd backend
   python -m app.main
   ```
   Server will start at http://localhost:8000

5. **Frontend**
   Open `frontend/index.html` in your browser.

### Docker

1. **Build and run**
   ```bash
   docker build -t instagram-downloader .
   docker run -p 8000:8000 instagram-downloader
   ```

2. **Using docker-compose** (if you create docker-compose.yml)
   ```bash
   docker-compose up
   ```

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/scrape` - Scrape post metadata
  - Body: `{"url": "https://www.instagram.com/p/..."}`
- `GET /api/download?url=<url>&index=0` - Download media

## Usage

1. Open the frontend in your browser
2. Paste an Instagram post or reel URL
3. Click "Scrape Post"
4. View the preview and metadata
5. Click "Download" to save the media

## Security & Limitations

- Rate limiting implemented to prevent abuse
- URL validation for Instagram domains only
- Requires Instagram login for private content (optional)
- Respects Instagram's terms of service
- No permanent file storage on server

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes only. Please respect Instagram's terms of service and copyright laws.

## Disclaimer

This tool is provided as-is for educational purposes. Users are responsible for complying with Instagram's terms of service and applicable laws regarding content downloading and usage.