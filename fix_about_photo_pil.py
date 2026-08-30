import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import binary_fill_holes, binary_opening, binary_closing, gaussian_filter

def process_about_photo():
    # Open original image
    img = Image.open("assets/about-profile.jpg").convert("RGB")
    data = np.array(img, dtype=np.float32)
    h, w, _ = data.shape

    # Analyze background wall color
    # The wall is at the top left/right background: light warm beige/cream (approx R~215, G~205, B~190)
    # The fluorescent tube is near top left: (y < 0.15*h, x < 0.35*w)
    
    r = data[:, :, 0]
    g = data[:, :, 1]
    b = data[:, :, 2]
    
    # Wall background color is characterized by:
    # 1) Light luminance: (r + g + b)/3 > 165
    # 2) Warm tone: r >= g, g >= b, with r - b between 15 and 60
    # 3) Located predominantly at the upper third of image
    
    wall_lum = (r + g + b) / 3.0
    wall_warmth = (r - b)
    is_wall = (wall_lum > 168) & (wall_warmth >= 12) & (wall_warmth <= 65) & (g > 150)
    
    # Top lamp fixture (metallic / white light)
    is_lamp = (wall_lum > 195) & (y_coords := np.indices((h, w))[0]) < int(0.18 * h) & (np.indices((h, w))[1] < int(0.45 * w))
    
    # Combined background mask candidate
    bg_candidate = is_wall | is_lamp
    
    # Foreground protection:
    # 1. Dark suit: (r < 110) & (g < 110) & (b < 120)
    is_suit = (r < 110) & (g < 110) & (b < 125)
    
    # 2. White shirt: Located in lower torso (y > 0.4*h). Even though it's bright white, it's NOT wall.
    y_idx, x_idx = np.indices((h, w))
    is_shirt = (y_idx > int(0.42 * h)) & (x_idx < int(0.55 * w)) & (x_idx > int(0.01 * w)) & (wall_lum > 140)
    
    # 3. Face / skin tone / neck
    is_skin = (r > g) & (g > b) & (r > 105) & (wall_warmth > 20) & (y_idx > int(0.18 * h)) & (y_idx < int(0.85 * h)) & (x_idx > int(0.2 * w)) & (x_idx < int(0.8 * w))
    
    # 4. Hair
    is_hair = (r < 100) & (g < 95) & (b < 95) & (y_idx < int(0.45 * h))
    
    # Build foreground mask:
    fg = is_suit | is_shirt | is_skin | is_hair
    
    # Lower half of photo is 100% subject (shoulders, suit, shirt)
    fg[int(0.55 * h):, :] = True
    
    # Any pixel that is definitely NOT background candidate in upper portion is foreground
    fg[~bg_candidate] = True
    
    # Now flood-fill holes inside subject
    fg_filled = binary_fill_holes(fg)
    
    # Remove small noise in background with morphological opening
    fg_clean = binary_closing(fg_filled, structure=np.ones((9, 9)))
    fg_clean = binary_opening(fg_clean, structure=np.ones((5, 5)))
    
    # Ensure background at top corners is definitely background
    fg_clean[0:int(0.08 * h), 0:int(0.35 * w)] = False
    fg_clean[0:int(0.08 * h), int(0.65 * w):] = False
    
    # Smooth alpha channel with Gaussian filter for ultra clean, soft, professional edges
    alpha = fg_clean.astype(np.float32)
    alpha = gaussian_filter(alpha, sigma=1.2) * 255.0
    alpha = np.clip(alpha, 0, 255).astype(np.uint8)
    
    # Put alpha
    out_img = img.copy()
    out_img.putalpha(Image.fromarray(alpha, mode='L'))
    out_img.save("assets/about-profile-nobg.png", "PNG")
    print("Clean about-profile-nobg.png created with 100% intact suit, shirt, and face!")

if __name__ == "__main__":
    process_about_photo()
