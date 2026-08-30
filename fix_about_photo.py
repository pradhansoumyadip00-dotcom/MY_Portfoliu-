import cv2
import numpy as np
from PIL import Image, ImageFilter

def fix_portrait():
    # Load image
    img = cv2.imread("assets/about-profile.jpg")
    h, w, _ = img.shape

    # Initial mask
    mask = np.zeros((h, w), np.uint8)

    # Background and foreground models for GrabCut
    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)

    # Define bounding box around subject (person occupies from ~10% down to bottom, and almost full width at bottom)
    rect = (int(w * 0.02), int(h * 0.05), int(w * 0.96), int(h * 0.94))

    cv2.grabCut(img, mask, rect, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_RECT)

    # Refine mask:
    # Wall background color sampling (top background)
    # The wall is light warm cream: BGR roughly (180-220, 200-240, 210-250)
    # The fluorescent tube light fixture is at the top left (y < 0.15*h, x < 0.4*w)
    
    # Force top 10% (wall and tube light) to be background
    mask[0:int(h * 0.07), :] = cv2.GC_BGD
    mask[0:int(h * 0.14), 0:int(w * 0.45)] = cv2.GC_BGD
    
    # Force the person's suit and white shirt to be foreground!
    # Bottom half (y > 0.45*h) is definitely person (suit & shirt)
    mask[int(h * 0.45):, int(w * 0.05):int(w * 0.95)] = cv2.GC_PR_FGD
    
    # The white shirt area (x < 0.4*w, y > 0.42*h)
    mask[int(h * 0.42):int(h * 0.85), int(w * 0.02):int(w * 0.42)] = cv2.GC_PR_FGD
    
    # The suit on the left (x < 0.3*w, y > 0.45*h)
    mask[int(h * 0.45):, 0:int(w * 0.35)] = cv2.GC_PR_FGD
    
    # Run grabcut again with refined mask
    cv2.grabCut(img, mask, None, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_MASK)

    # Final mask where 1 and 3 are foreground
    final_mask = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
    
    # Clean up small noise in mask using morphological operations
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    final_mask = cv2.morphologyEx(final_mask, cv2.MORPH_CLOSE, kernel)
    final_mask = cv2.morphologyEx(final_mask, cv2.MORPH_OPEN, kernel)

    # Convert to alpha channel
    alpha = (final_mask * 255).astype(np.uint8)

    # Feather alpha edges slightly with Gaussian Blur for seamless blending
    alpha_pil = Image.fromarray(alpha).filter(ImageFilter.GaussianBlur(radius=1.0))
    alpha = np.array(alpha_pil)

    # Create RGBA image
    b, g, r = cv2.split(img)
    rgba = [r, g, b, alpha]
    dst = cv2.merge(rgba)

    # Save output
    out_pil = Image.fromarray(dst)
    out_pil.save("assets/about-profile-nobg.png", "PNG")
    print("Fixed about-profile-nobg.png successfully generated with complete suit and shirt!")

if __name__ == "__main__":
    fix_portrait()
