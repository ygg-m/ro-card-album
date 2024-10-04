import sys
import os
from PIL import Image, ImageDraw
import json

def visualize_pixel_area(image_path, pixel_coords, output_path):
    """ Helper function to visualize the 5x5 pixel area by marking it on the image. """
    with Image.open(image_path) as img:
        draw = ImageDraw.Draw(img)
        # Draw a small rectangle around the 5x5 pixel area for visibility
        area_size = 5
        top_left = (pixel_coords[0] - area_size//2, pixel_coords[1] - area_size//2)
        bottom_right = (pixel_coords[0] + area_size//2, pixel_coords[1] + area_size//2)
        draw.rectangle([top_left, bottom_right], outline="blue", width=2)  # Mark the 5x5 pixel area
        img.save(output_path)
        print(f"Saved image with marked 5x5 pixel area at {output_path}")

def extract_color_from_area(img, pixel_x, pixel_y, area_size=5):
    """ Extract colors from a specified area and return the center pixel color. """
    # Ensure the image is in RGB mode
    img = img.convert('RGB')
    
    # Get the color of the center pixel
    center_color = img.getpixel((pixel_x, pixel_y))
    
    # Convert to hex
    hex_color = '#{:02x}{:02x}{:02x}'.format(*center_color)
    
    return hex_color

def extract_color_from_bmps(folder_path):
    color_map = {}
    
    print(f"Scanning folder: {folder_path}")
    if not os.path.exists(folder_path):
        print(f"Error: The specified folder does not exist: {folder_path}")
        return color_map

    files = os.listdir(folder_path)
    print(f"Total files found in the folder: {len(files)}")
    
    bmp_files = [f for f in files if f.lower().endswith('.bmp')]
    print(f"BMP files found: {len(bmp_files)}")
    
    for filename in bmp_files:
        file_path = os.path.join(folder_path, filename)
        print(f"Processing file: {file_path}")
        
        try:
            with Image.open(file_path) as img:
                width, height = img.size
                print(f"Image dimensions: {width}x{height}")
                
                if width < 27 or height < 12:
                    print(f"Warning: Image {filename} is too small ({width}x{height})")
                    continue

                # Confirm pixel coordinates
                pixel_x, pixel_y = width - 27, 12
                print(f"Checking pixel at ({pixel_x}, {pixel_y})")
                
                # Visualize pixel area
                output_path = os.path.join(f"{folder_path}\marked", f"marked_{filename}")
                visualize_pixel_area(file_path, (pixel_x, pixel_y), output_path)

                # Get the color from the specified pixel
                color_hex = extract_color_from_area(img, pixel_x, pixel_y)
                
                color_map[filename] = color_hex
                print(f"Extracted color: {color_hex}")
        except Exception as e:
            print(f"Error processing {filename}: {str(e)}")
    
    return color_map

def save_color_map(color_map, output_file):
    with open(output_file, 'w') as f:
        json.dump(color_map, f, indent=4, ensure_ascii=False)
    print(f"Color map saved to {output_file}")
    print(f"Number of entries in color map: {len(color_map)}")

# Usage
folder_path = r'D:\GitHub\ro-card-viewer\src\assets\card\original'
output_file = 'color_map.json'

try:
    color_map = extract_color_from_bmps(folder_path)
    save_color_map(color_map, output_file)
except Exception as e:
    print(f"An error occurred: {str(e)}")