import cv2
import numpy as np
from PIL import Image, ImageFilter

def create_smart_matte():
    img = cv2.imread("assets/about-profile.jpg")
    h, w, _ = img.shape

    # Color difference from beige wall [B, G, R]
    bg_color = np.array([165.0, 185.0, 198.0], dtype=np.float32)
    diff = np.linalg.norm(img.astype(np.float32) - bg_color, axis=2)

    # Initial mask
    mask = np.full((h, w), cv2.GC_PR_FGD, dtype=np.uint8)

    # Definite background: anywhere color is close to wall beige
    is_wall = (diff < 40) & (np.indices((h, w))[0] < int(h * 0.58))
    mask[is_wall] = cv2.GC_BGD

    # Very top 10%
    mask[0:int(h * 0.10), :] = cv2.GC_BGD
    # Top-left lamp area
    mask[0:int(h * 0.18), 0:int(w * 0.35)] = cv2.GC_BGD
    
    # Right background above shoulder & behind neck (y: 0.20 to 0.55*h, x: > 0.65*w)
    right_wall = (np.indices((h, w))[1] > int(w * 0.66)) & (np.indices((h, w))[0] < int(h * 0.54)) & (diff < 45)
    mask[right_wall] = cv2.GC_BGD

    # Definite foreground:
    # 1. Hair
    cv2.ellipse(mask, (int(w * 0.53), int(h * 0.18)), (int(w * 0.24), int(h * 0.13)), 0, 0, 360, cv2.GC_FGD, -1)
    # 2. Face and Ears
    cv2.circle(mask, (int(w * 0.52), int(h * 0.32)), int(w * 0.20), cv2.GC_FGD, -1)
    # 3. Neck & collar
    cv2.rectangle(mask, (int(w * 0.32), int(h * 0.42)), (int(w * 0.66), int(h * 0.58)), cv2.GC_FGD, -1)
    # 4. White shirt
    shirt_area = (np.indices((h, w))[0] > int(h * 0.45)) & (np.indices((h, w))[1] > int(w * 0.10)) & (np.indices((h, w))[1] < int(w * 0.65)) & (img[:, :, 2] > 180)
    mask[shirt_area] = cv2.GC_FGD
    # 5. Suit jacket (Dark pixels in lower body)
    suit_area = (np.indices((h, w))[0] > int(h * 0.45)) & (img[:, :, 0] < 120) & (img[:, :, 1] < 120) & (img[:, :, 2] < 120)
    mask[suit_area] = cv2.GC_FGD
    # Lower 42% is definitely subject
    mask[int(h * 0.58):, :] = cv2.GC_FGD

    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    cv2.grabCut(img, mask, None, bgdModel, fgdModel, 8, cv2.GC_INIT_WITH_MASK)

    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
    fg_mask[int(h * 0.58):, :] = 255

    # Fill internal holes
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel)
    
    contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(fg_mask, contours, -1, 255, -1)

    # Edge feathering
    mask_pil = Image.fromarray(fg_mask).filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(mask_pil)

    # Assemble RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([r, g, b, alpha])

    out = Image.fromarray(rgba)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Flawless assets/about-profile-nobg.png generated!")

if __name__ == "__main__":
    create_smart_matte()
