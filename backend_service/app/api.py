from fastapi import APIRouter, UploadFile, File, Query
from fastapi.responses import StreamingResponse
from .services.compressor import compress_image

router = APIRouter()

@router.post("/jpeg/compress", summary="Compress JPEG Image")
async def compress(
    file: UploadFile = File(..., description="Upload a JPEG image"),
    quality: int = Query(75, ge=10, le=95, description="Compression quality (10-100)"),
    remove_exif: bool = Query(False, description="Remove EXIF metadata from image")
):
    img_stream = compress_image(file.file, quality, remove_exif)
    return StreamingResponse(img_stream, media_type="image/jpeg")