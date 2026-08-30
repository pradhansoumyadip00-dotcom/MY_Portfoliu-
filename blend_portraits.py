import numpy as np
from PIL import Image, ImageFilter

def remove_background_studio(input_path, output_path, bg_color_sample=(220, 220, 220), tolerance=40):
    img = Image.open(input_path).convert("RGBA")
    data = np.array(img, dtype=np.float32)
    r, g, b, a = data[:, :, 0], data[:, :, 1], data[:, :, 2], data[:, :, 3]
    
    # Sample top-left and top-right corners for background color
    corners = np.concatenate([
        data[0:20, 0:20, :3].reshape(-1, 3),
        data[0:20, -20:, :3].reshape(-1, 3)
    ], axis=0)
    bg_mean = np.median(corners, axis=0)
    
    # Calculate color distance to background
    diff = np.sqrt(np.sum((data[:, :, :3] - bg_mean) ** 2, axis=2))
    
    # Create smooth alpha mask
    # Inside subject: high diff -> alpha 1
    # Background: low diff -> alpha 0
    alpha = np.clip((diff - 22) / 30.0, 0.0, 1.0) * 255.0
    
    # Protect subject center and bottom (clothing, face)
    h, w = diff.shape
    y_indices, x_indices = np.indices((h, w))
    
    # Protect middle/lower torso
    center_mask = ((y_indices > h * 0.28) & (x_indices > w * 0.2) & (x_indices < w * 0.8))
    # Dark clothing protection (navy suit / hair)
    dark_mask = (r < 90) & (g < 90) & (b < 95)
    # Skin tone protection
    skin_mask = (r > g) & (g > b) & (r > 90) & (diff > 15)
    
    alpha[dark_mask | skin_mask | center_mask] = 255.0
    
    # Smooth edges with Gaussian filter
    alpha_img = Image.fromarray(alpha.astype(np.uint8), mode='L')
    alpha_img = alpha_img.filter(ImageFilter.GaussianBlur(radius=1.2))
    
    img.putalpha(alpha_img)
    img.save(output_path, "PNG")
    print(f"Blended cutout saved to {output_path}")

try:
    from rembg import remove
    print("Trying rembg...")
    for src, dst in [("assets/profile.jpg", "assets/profile-nobg.png"), ("assets/about-profile.jpg", "assets/about-profile-nobg.png")]:
        im = Image.open(src)
        out = remove(im)
        out.save(dst, "PNG")
        print(f"Rembg saved {dst}")
except Exception as e:
    print(f"Rembg fallback: {e}")
    remove_background_studio("assets/profile.jpg", "assets/profile-nobg.png")
    remove_background_studio("assets/about-profile.jpg", "assets/about-profile-nobg.png")
