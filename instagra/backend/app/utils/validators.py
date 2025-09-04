import re
from urllib.parse import urlparse

def is_valid_instagram_url(url: str) -> bool:
    """
    Validate if the URL is a valid Instagram post or reel URL.
    """
    if not url:
        return False
    
    try:
        parsed = urlparse(url)
        if parsed.netloc not in ['www.instagram.com', 'instagram.com']:
            return False
        
        # Check for /p/ or /reel/ paths
        if not re.search(r'/p/[^/?]+|/reel/[^/?]+', parsed.path):
            return False
        
        return True
    except Exception:
        return False

def extract_shortcode(url: str) -> str:
    """
    Extract shortcode from Instagram URL.
    """
    match = re.search(r'/p/([^/?]+)|/reel/([^/?]+)', url)
    if match:
        return match.group(1) or match.group(2)
    return ""