import cv2
import numpy as np
from PIL import Image, ImageFilter

def create_precise_cutout():
    img = cv2.imread("assets/about-profile.jpg")
    h, w = img.shape[:2]

    mask = np.zeros((h, w), np.uint8)
    mask[:, :] = cv2.GC_PR_BGD

    # Definite background regions
    mask[0:int(h * 0.09), :] = cv2.GC_BGD
    mask[0:int(h * 0.17), 0:int(w * 0.45)] = cv2.GC_BGD
    mask[0:int(h * 0.25), int(w * 0.70):] = cv2.GC_BGD
    mask[int(h * 0.15):int(h * 0.48), 0:int(w * 0.20)] = cv2.GC_BGD
    
    # Right-side wall between head/ear and shoulder
    mask[int(h * 0.25):int(h * 0.50), int(w * 0.68):] = cv2.GC_BGD
    # Left-side wall above collar
    mask[int(h * 0.30):int(h * 0.48), 0:int(w * 0.25)] = cv2.GC_BGD

    # Definite foreground regions
    # Head & Face center
    cv2.circle(mask, (int(w * 0.52), int(h * 0.35)), int(w * 0.20), cv2.GC_FGD, -1)
    # Hair
    cv2.ellipse(mask, (int(w * 0.52), int(h * 0.18)), (int(w * 0.22), int(h * 0.11)), 0, 0, 360, cv2.GC_FGD, -1)
    # Neck & collar
    cv2.rectangle(mask, (int(w * 0.33), int(h * 0.44)), (int(w * 0.65), int(h * 0.65)), cv2.GC_FGD, -1)
    # White Shirt and Torso (Keep 100% of white shirt!)
    cv2.rectangle(mask, (int(w * 0.12), int(h * 0.52)), (int(w * 0.65), int(h * 0.98)), cv2.GC_FGD, -1)
    # Suit jacket on left side (Keep 100% of suit shoulder on left!)
    cv2.rectangle(mask, (0, int(h * 0.48)), (int(w * 0.35), h), cv2.GC_FGD, -1)
    # Suit jacket on right side (Keep 100% of suit on right!)
    cv2.rectangle(mask, (int(w * 0.45), int(h * 0.52)), (w, h), cv2.GC_FGD, -1)
    # Lower 30% of image is definitely subject
    cv2.rectangle(mask, (0, int(h * 0.68)), (w, h), cv2.GC_FGD, -1)

    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    cv2.grabCut(img, mask, None, bgdModel, fgdModel, 10, cv2.GC_INIT_WITH_MASK)

    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    kernel_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel_close)
    
    contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(fg_mask, contours, -1, 255, -1)

    # Edge anti-aliasing with Gaussian blur
    alpha_pil = Image.fromarray(fg_mask).filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(alpha_pil)

    # Assemble RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([r, g, b, alpha])

    out = Image.fromarray(rgba)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Flawless assets/about-profile-nobg.png generated!")

if __name__ == "__main__":
    create_precise_cutout()
