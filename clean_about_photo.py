# pyrefly: ignore [missing-import]
import cv2
import numpy as np
# pyrefly: ignore [missing-import]
from PIL import Image, ImageFilter

def process_perfect_cutout():
    img = cv2.imread("assets/about-profile.jpg")
    h, w = img.shape[:2]

    # Initialize mask
    mask = np.full((h, w), cv2.GC_PR_BGD, dtype=np.uint8)

    # 1. Definite Background (Wall, lamp, ceiling):
    # Top 12%
    mask[0:int(h * 0.12), :] = cv2.GC_BGD
    # Top-left lamp area
    mask[0:int(h * 0.20), 0:int(w * 0.48)] = cv2.GC_BGD
    # Left wall beside head above collar
    mask[int(h * 0.10):int(h * 0.48), 0:int(w * 0.28)] = cv2.GC_BGD
    # Right wall beside head above shoulder
    mask[int(h * 0.10):int(h * 0.50), int(w * 0.72):] = cv2.GC_BGD

    # 2. Definite Foreground (Head, face, ears, neck, white shirt, suit):
    # Head & hair ellipse
    cv2.ellipse(mask, (int(w * 0.52), int(h * 0.30)), (int(w * 0.20), int(h * 0.20)), 0, 0, 360, cv2.GC_FGD, -1)
    # Neck
    cv2.rectangle(mask, (int(w * 0.32), int(h * 0.42)), (int(w * 0.68), int(h * 0.60)), cv2.GC_FGD, -1)
    # Entire lower torso (suit + shirt 100% preserved)
    cv2.rectangle(mask, (0, int(h * 0.48)), (w, h), cv2.GC_FGD, -1)

    # 3. GrabCut
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    cv2.grabCut(img, mask, None, bgdModel, fgdModel, 8, cv2.GC_INIT_WITH_MASK)

    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    # Force lower body to be 100% foreground
    fg_mask[int(h * 0.48):, :] = 255

    # Clean mask
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel)
    
    contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(fg_mask, contours, -1, 255, -1)

    # Smooth edges with Gaussian filter
    mask_pil = Image.fromarray(fg_mask).filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(mask_pil)

    # RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([r, g, b, alpha])

    out = Image.fromarray(rgba)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Flawless assets/about-profile-nobg.png created!")

if __name__ == "__main__":
    process_perfect_cutout()
