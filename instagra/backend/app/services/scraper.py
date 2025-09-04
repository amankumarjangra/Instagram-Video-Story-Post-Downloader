import instaloader
import re
from typing import List, Dict, Any
import os
from dotenv import load_dotenv
from ..utils.validators import is_valid_instagram_url

load_dotenv()

class InstagramScraper:
    def __init__(self):
        self.L = instaloader.Instaloader()
        self._setup_session()

    def _setup_session(self):
        username = os.getenv('INSTAGRAM_USERNAME')
        password = os.getenv('INSTAGRAM_PASSWORD')
        session_file = os.getenv('SESSION_FILE')

        if session_file and os.path.exists(session_file):
            self.L.load_session_from_file(username or '', session_file)
        elif username and password:
            try:
                self.L.login(username, password)
            except Exception as e:
                print(f"Login failed: {e}")
        # If no credentials, proceed without login (limited access)

    def extract_shortcode(self, url: str) -> str:
        # Regex to extract shortcode from Instagram URL
        match = re.search(r'/p/([^/?]+)|/reel/([^/?]+)', url)
        if match:
            return match.group(1) or match.group(2)
        raise ValueError("Invalid Instagram URL")

    def scrape_post(self, url: str) -> Dict[str, Any]:
        if not is_valid_instagram_url(url):
            raise ValueError("Invalid Instagram URL")
        shortcode = self.extract_shortcode(url)
        try:
            post = instaloader.Post.from_shortcode(self.L.context, shortcode)
            
            # Extract metadata
            username = post.owner_username
            profile_pic = post.owner_profile.profile_pic_url if post.owner_profile else None
            caption = post.caption
            date = post.date.isoformat() if post.date else None
            
            # Extract media items
            items = []
            if post.typename == 'GraphSidecar':  # Carousel
                for node in post.get_sidecar_nodes():
                    item = {
                        'type': 'video' if node.is_video else 'image',
                        'url': node.video_url if node.is_video else node.display_url,
                        'thumbnail': node.display_url
                    }
                    items.append(item)
            else:  # Single post
                media_url = None
                if post.is_video:
                    media_url = post.video_url
                    if not media_url:
                        # Fallback: try to get video URL from different attributes
                        media_url = getattr(post, 'video_url', None) or post.url
                else:
                    media_url = post.url

                item = {
                    'type': 'video' if post.is_video else 'image',
                    'url': media_url,
                    'thumbnail': post.url  # Use main URL as thumbnail for single posts
                }
                items.append(item)
            
            return {
                'username': username,
                'profile_pic': profile_pic,
                'caption': caption,
                'date': date,
                'items': items
            }
        except instaloader.exceptions.InstaloaderException as e:
            if "403" in str(e) or "Forbidden" in str(e):
                raise ValueError("Instagram access blocked. Try adding login credentials to .env file or the content may be private.")
            raise ValueError(f"Failed to scrape post: {str(e)}")
        except Exception as e:
            raise ValueError(f"Unexpected error: {str(e)}")

# Async wrapper
async def scrape_instagram_post(url: str) -> Dict[str, Any]:
    import asyncio
    scraper = InstagramScraper()
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, scraper.scrape_post, url)