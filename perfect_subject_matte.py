import cv2
import numpy as np
from PIL import Image, ImageFilter

def make_perfect_matte():
    img = cv2.imread("assets/about-profile.jpg")
    h, w = img.shape[:2]

    # Use color and edge thresholding
    # Convert to HSV and Lab
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)

    # Background wall in HSV is low saturation, high value, hue ~15-35
    # Let's create an accurate background detector
    # Wall colors: L > 180, a in [125, 138], b in [130, 155]
    L = lab[:, :, 0]
    A = lab[:, :, 1]
    B = lab[:, :, 2]

    # Background is bright and warm
    is_bg_wall = (L > 165) & (A >= 124) & (A <= 138) & (B >= 128) & (B <= 155)
    # Background lamp fixture at top
    is_bg_lamp = (L > 195) & (np.indices((h, w))[0] < int(0.18 * h))

    is_bg = is_bg_wall | is_bg_lamp

    # Definite foreground protection:
    # All dark suit / hair / eyes: L < 115
    # Skin: A > 138 or (L in [110, 185] and A > 133 and B > 135)
    # White shirt in lower body: (np.indices((h, w))[0] > int(0.42 * h)) & (np.indices((h, w))[1] < int(0.55 * w))
    # Full lower body: np.indices((h, w))[0] > int(0.60 * h)
    y_grid, x_grid = np.indices((h, w))

    is_person = (L < 125) | ((A > 133) & (B > 133)) | ((y_grid > int(0.42 * h)) & (x_grid < int(0.58 * w)) & (L > 130)) | (y_grid > int(0.62 * h))

    # Upper region background removal
    is_bg_refined = is_bg & (~is_person)

    # Initial mask
    mask = np.zeros((h, w), np.uint8)
    mask[is_bg_refined] = cv2.GC_BGD
    mask[is_person] = cv2.GC_FGD
    
    # Probable areas
    mask[~is_bg_refined & ~is_person] = cv2.GC_PR_FGD

    # Explicitly protect the ears & hair & suit boundaries
    # Head ellipse
    cv2.ellipse(mask, (int(w * 0.53), int(h * 0.32)), (int(w * 0.28), int(h * 0.24)), 0, 0, 360, cv2.GC_FGD, -1)
    # Entire lower torso
    cv2.rectangle(mask, (0, int(h * 0.48)), (w, h), cv2.GC_FGD, -1)

    # Top border is background
    mask[0:int(h * 0.08), :] = cv2.GC_BGD
    mask[0:int(h * 0.16), 0:int(w * 0.45)] = cv2.GC_BGD

    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    cv2.grabCut(img, mask, None, bgdModel, fgdModel, 6, cv2.GC_INIT_WITH_MASK)

    fg_mask = np.where((mask == cv2.GC_FGD) | (mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)

    # Clean mask
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel)
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_OPEN, kernel)

    # Fill holes
    contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(fg_mask, contours, -1, 255, -1)

    # Smooth edges with feathering
    alpha_pil = Image.fromarray(fg_mask).filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(alpha_pil)

    # RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([r, g, b, alpha])

    out = Image.fromarray(rgba)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Perfect matte generated!")

if __name__ == "__main__":
    make_perfect_matte()
