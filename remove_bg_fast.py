import sys
from rembg import remove, new_session
from PIL import Image

def process():
    print("Initializing u2netp session (~4.7MB lightweight model)...")
    session = new_session("u2netp")
    
    for src, dst in [("assets/profile.jpg", "assets/profile-nobg.png"), ("assets/about-profile.jpg", "assets/about-profile-nobg.png")]:
        print(f"Removing background from {src} -> {dst}...")
        img = Image.open(src)
        out = remove(img, session=session)
        out.save(dst, "PNG")
        print(f"Saved {dst}")

if __name__ == "__main__":
    process()
