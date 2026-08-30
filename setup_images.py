import shutil
from PIL import Image

def setup_user_images():
    # 1. Hero Image
    shutil.copy("assets/AdobeExpressPhotos_ab05d799667847a89f05db86c78fe417_CopyEdited.png", "assets/profile.png")
    print("Saved assets/profile.png")

    # 2. About Image
    img = Image.open("assets/WhatsApp Image 2026-08-29 at 9.21.20 PM (2).jpeg")
    img.save("assets/about-profile.png", "PNG")
    print("Saved assets/about-profile.png")

if __name__ == "__main__":
    setup_user_images()
