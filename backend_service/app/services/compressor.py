from PIL import Image
import io

def compress_image(file, quality: int = 75, remove_exif: bool = True) -> io.BytesIO:
    img = Image.open(file)
    if remove_exif and "exif" in img.info:
        data = list(img.getdata())
        img_no_exif = Image.new(img.mode, img.size)
        img_no_exif.putdata(data)
        img = img_no_exif

    img_io = io.BytesIO()
    img.save(img_io, format="JPEG", optimize=True, quality=quality)
    img_io.seek(0)
    return img_io