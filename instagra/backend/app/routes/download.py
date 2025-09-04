from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import httpx
import io
from ..services.scraper import scrape_instagram_post

router = APIRouter()

class ScrapeRequest(BaseModel):
    url: str

@router.post("/scrape")
async def scrape_post(request: ScrapeRequest):
    try:
        data = await scrape_instagram_post(request.url)
        return {"status": "ok", "post": data}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/proxy-image")
async def proxy_image(image_url: str = Query(...)):
    """Proxy images from Instagram CDN to avoid CORS issues"""
    try:
        async with httpx.AsyncClient() as client:
            async with client.stream("GET", image_url, follow_redirects=True, timeout=30.0) as response:
                if response.status_code != 200:
                    raise HTTPException(status_code=response.status_code, detail="Failed to fetch image")

                # Stream the image data
                async def generate():
                    async for chunk in response.aiter_bytes():
                        yield chunk

                # Get content type from response headers
                content_type = response.headers.get('content-type', 'image/jpeg')

                return StreamingResponse(
                    generate(),
                    media_type=content_type,
                    headers={
                        "Access-Control-Allow-Origin": "*",
                        "Access-Control-Allow-Methods": "GET",
                        "Access-Control-Allow-Headers": "*",
                        "Cache-Control": "public, max-age=3600"  # Cache for 1 hour
                    }
                )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to proxy image: {str(e)}")

@router.get("/download")
async def download_media(url: str = Query(...), index: int = Query(0)):
    try:
        data = await scrape_instagram_post(url)
        if index >= len(data['items']):
            raise HTTPException(status_code=400, detail="Invalid index")

        media_url = data['items'][index]['url']
        media_type = data['items'][index]['type']

        if not media_url:
            raise HTTPException(status_code=404, detail="Media URL not found")

        # Stream the media directly without loading into memory
        async def generate():
            async with httpx.AsyncClient() as client:
                async with client.stream("GET", media_url, follow_redirects=True, timeout=30.0) as response:
                    if response.status_code != 200:
                        raise HTTPException(status_code=500, detail=f"Failed to fetch media: HTTP {response.status_code}")

                    async for chunk in response.aiter_bytes():
                        yield chunk

        content_type = 'video/mp4' if media_type == 'video' else 'image/jpeg'
        filename = f"{data['username']}_{index}.{'mp4' if media_type == 'video' else 'jpg'}"

        return StreamingResponse(
            generate(),
            media_type=content_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal server error")