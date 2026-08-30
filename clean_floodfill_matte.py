import cv2
import numpy as np
from PIL import Image, ImageFilter

def clean_floodfill_matte():
    img = cv2.imread("assets/about-profile.jpg")
    h, w = img.shape[:2]

    # Convert to Lab and Gray for accurate color distance
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    
    # Target wall color at (10, 10)
    # The wall is very uniform beige: L~190-210, a~128-132, b~135-145
    # Let's create a mask using floodFill from multiple seed points on the wall
    # Seeds on wall: (5, 5), (w-5, 5), (5, int(h*0.25)), (w-5, int(h*0.25)), (int(w*0.1), int(h*0.35)), (int(w*0.88), int(h*0.35))
    
    wall_mask = np.zeros((h + 2, w + 2), np.uint8)
    
    # Low and high tolerances in BGR
    # The wall is light cream/beige
    seeds = [
        (5, 5),
        (w - 10, 5),
        (int(w * 0.2), 5),
        (int(w * 0.8), 5),
        (5, int(h * 0.25)),
        (w - 10, int(h * 0.25)),
        (10, int(h * 0.38)),
        (w - 10, int(h * 0.38)),
        (int(w * 0.15), int(h * 0.15)),
        (int(w * 0.85), int(h * 0.18)),
        (int(w * 0.82), int(h * 0.35)),
        (int(w * 0.18), int(h * 0.38))
    ]
    
    img_work = img.copy()
    
    for sx, sy in seeds:
        if sx < w and sy < h:
            cv2.floodFill(
                img_work, 
                wall_mask, 
                (sx, sy), 
                newVal=(0, 255, 0), 
                loDiff=(22, 22, 22), 
                upDiff=(22, 22, 22), 
                flags=4 | (255 << 8) | cv2.FLOODFILL_MASK_ONLY
            )
            
    # Extract wall mask without padding
    is_wall = wall_mask[1:h+1, 1:w+1] == 255
    
    # The lamp tube is at the very top left (y < 0.16*h, x < 0.4*w)
    is_lamp = (np.indices((h, w))[0] < int(0.16 * h)) & (np.indices((h, w))[1] < int(0.42 * w)) & (lab[:, :, 0] > 185)
    
    is_bg = is_wall | is_lamp
    
    # Foreground is NOT background
    fg_mask = np.where(is_bg, 0, 255).astype(np.uint8)
    
    # Enforce lower body (y > 0.48*h) is 100% foreground
    fg_mask[int(h * 0.50):, :] = 255
    
    # Enforce head center is 100% foreground
    cv2.circle(fg_mask, (int(w * 0.52), int(h * 0.33)), int(w * 0.22), 255, -1)
    
    # Morphological clean up
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    fg_mask = cv2.morphologyEx(fg_mask, cv2.MORPH_CLOSE, kernel)
    
    # Fill any holes
    contours, _ = cv2.findContours(fg_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(fg_mask, contours, -1, 255, -1)
    
    # Smooth edges with Gaussian filter
    alpha_pil = Image.fromarray(fg_mask).filter(ImageFilter.GaussianBlur(radius=1.2))
    alpha = np.array(alpha_pil)
    
    # Assemble RGBA
    b, g, r = cv2.split(img)
    rgba = cv2.merge([r, g, b, alpha])
    
    out = Image.fromarray(rgba)
    out.save("assets/about-profile-nobg.png", "PNG")
    print("Clean floodfill matte saved to assets/about-profile-nobg.png!")

if __name__ == "__main__":
    clean_floodfill_matte()
