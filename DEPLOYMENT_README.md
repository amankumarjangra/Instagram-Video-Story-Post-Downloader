# 🚀 Instagram Downloader - Render Deployment Guide

This guide will help you deploy your Instagram Downloader application to Render with both frontend and backend working correctly.

## 📋 Prerequisites

- GitHub account
- Render account (https://render.com)
- Your project pushed to GitHub

## 🔧 Pre-Deployment Configuration

### 1. Update API URLs in Frontend

Before deploying, you need to update the API URLs in your frontend configuration:

#### Option A: Same Render App (Recommended)
If you're deploying both frontend and backend in the same Render app:

1. Open `frontend/config.js`
2. Update the `API_BASE_URL` configuration:
```javascript
// For same-app deployment
if (hostname.includes('instagram-video-story-post-downloader')) {
    return ''; // Use relative URLs
}
```

#### Option B: Separate Apps
If you're deploying frontend and backend as separate Render apps:

1. Deploy backend first and get its URL (e.g., `https://instagram-video-story-post-downloader.onrender.com`)
2. Open `frontend/config.js`
3. Update the backend URL:
```javascript
// For separate backend deployment
return 'https://instagram-video-story-post-downloader.onrender.com';
```

### 2. Update CORS Configuration

Open `backend/app/main.py` and update the CORS origins:

```python
cors_origins = [
    "http://localhost:3000",  # Local development
    "http://127.0.0.1:3000",  # Local development
    "https://instagram-video-story-post-downloader.onrender.com",  # Your actual Render URL
]
```

## 🚀 Deployment Steps

### Step 1: Prepare Your Repository

1. Make sure all files are committed:
```bash
git add .
git commit -m "Ready for Render deployment"
git push origin main
```

### Step 2: Deploy Backend to Render

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click "New" → "Web Service"
3. Connect your GitHub repository
4. Configure the service:
   - **Name**: `instagram-downloader-api` (or your choice)
   - **Environment**: `Docker`
   - **Branch**: `main` (or your deployment branch)
   - **Build Command**: Leave empty (uses Dockerfile)
   - **Start Command**: Leave empty (uses Dockerfile CMD)

5. Add Environment Variables (if needed):
   - `PORT`: `8000` (automatically set by Render)
   - `ENVIRONMENT`: `production`

6. Click "Create Web Service"

### Step 3: Deploy Frontend to Render (Optional)

If you want to deploy the frontend separately:

1. Create a new Render Static Site
2. Connect the same repository
3. Configure:
   - **Name**: `instagram-downloader-frontend`
   - **Branch**: `main`
   - **Build Command**: Leave empty
   - **Publish Directory**: `frontend`

### Step 4: Update Frontend Configuration

After deployment, update `frontend/config.js` with your actual Render URLs:

```javascript
// Example configuration
if (hostname.includes('your-app-name')) {
    return 'https://your-backend-app.onrender.com';
}
```

## 🔍 Testing Your Deployment

### 1. Test Backend API
Visit your Render backend URL:
- `https://your-app.onrender.com/` - API information
- `https://your-app.onrender.com/api/health` - Health check
- `https://your-app.onrender.com/docs` - API documentation

### 2. Test Frontend
Visit your Render frontend URL and try:
- Entering an Instagram URL
- Clicking "Scrape & Download"
- Verifying API calls work in browser developer tools

## 🐛 Troubleshooting

### Common Issues:

#### 1. CORS Errors
- Check that your Render frontend URL is in the `cors_origins` list in `backend/app/main.py`
- Make sure the protocol (http/https) matches

#### 2. API Connection Failed
- Verify the API_BASE URL in `frontend/config.js` points to your Render backend
- Check browser developer tools for network errors

#### 3. Build Failures
- Ensure all dependencies are in `requirements.txt`
- Check that your Dockerfile is valid
- Verify Python version compatibility

#### 4. Port Issues
- Render automatically sets the `PORT` environment variable
- Your app should use `os.getenv("PORT", 8000)` for dynamic port binding

## 📁 Project Structure

```
your-project/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app with CORS
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables
├── frontend/
│   ├── index.html           # Main HTML file
│   ├── script.js            # Frontend JavaScript
│   ├── config.js            # API configuration
│   └── style.css            # Styles
├── Dockerfile               # Docker configuration
├── render.yaml             # Render deployment config
├── requirements.txt        # Root requirements
└── .dockerignore           # Docker ignore file
```

## 🔒 Security Considerations

1. **CORS**: Only allow specific origins in production
2. **Rate Limiting**: Already implemented with SlowAPI
3. **Environment Variables**: Store sensitive data in Render environment variables
4. **HTTPS**: Render automatically provides SSL certificates

## 📞 Support

If you encounter issues:
1. Check the Render logs in your dashboard
2. Verify your configuration files
3. Test locally before deploying
4. Check browser developer tools for frontend errors

## 🎉 Success!

Once deployed successfully, your Instagram Downloader will be live on Render with:
- ✅ Working API endpoints
- ✅ Functional frontend interface
- ✅ Proper CORS configuration
- ✅ Environment-based configuration
- ✅ Production-ready setup

Your users can now access the application at your Render URL! 🚀