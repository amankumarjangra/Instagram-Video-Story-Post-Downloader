// Configuration file for API endpoints
const CONFIG = {
    // Backend API URLs
    API_BASE_URL: (() => {
        const hostname = window.location.hostname;

        // Production: Running on Render
        if (hostname.includes('onrender.com')) {
            // Option 1: Same app (frontend and backend together)
            if (hostname.includes('instagram-video-story-post-downloader')) {
                return ''; // Use relative URLs
            }
            // Option 2: Separate backend deployment
            return 'https://instagram-video-story-post-downloader.onrender.com';
        }

        // Local development
        return 'http://localhost:8002';
    })(),

    // Environment detection
    IS_PRODUCTION: window.location.hostname.includes('onrender.com'),
    IS_DEVELOPMENT: window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1',

    // API endpoints
    ENDPOINTS: {
        SCRAPE: '/api/scrape',
        DOWNLOAD: '/api/download',
        PROXY_IMAGE: '/api/proxy-image',
        HEALTH: '/api/health'
    }
};

// Make CONFIG available globally
window.CONFIG = CONFIG;

// Debug logging
console.log('🚀 App Configuration:');
console.log('- Environment:', CONFIG.IS_PRODUCTION ? 'Production' : 'Development');
console.log('- API Base:', CONFIG.API_BASE_URL || 'Relative URLs');
console.log('- Hostname:', window.location.hostname);