import sys
from rembg import remove, new_session
from PIL import Image

def process():
    print("Loading u2net_human_seg session (specialized for people, hair, and suits)...")
    session = new_session("u2net_human_seg")
    
    img = Image.open("assets/about-profile.jpg")
    print("Removing background with human_seg...")
    out = remove(img, session=session)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Saved assets/about-profile-nobg.png with u2net_human_seg!")

if __name__ == "__main__":
    process()
