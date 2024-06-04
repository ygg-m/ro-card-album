import os
import json
from PIL import Image
import numpy as np

def determine_type(image_path):
    image = Image.open(image_path).convert("RGB")  # Convert to RGB to ensure consistency
    img_array = np.array(image)
    
    # Get the top 2 rows of pixels
    top_rows = img_array[:2, :, :]
    
    # Define the color ranges (min and max values for each color)
    red_range = [(150, 0, 0), (255, 100, 100)]
    yellow_range = [(150, 150, 0), (255, 255, 100)]
    white_range = [(200, 200, 200), (255, 255, 255)]
    green_range = [(0, 150, 0), (100, 255, 100)]

    def in_range(pixel, color_range):
        return all(color_range[0][i] <= pixel[i] <= color_range[1][i] for i in range(3))

    # Check if the top 2 rows are predominantly one of the colors
    red_count = sum(in_range(pixel, red_range) for row in top_rows for pixel in row)
    yellow_count = sum(in_range(pixel, yellow_range) for row in top_rows for pixel in row)
    white_count = sum(in_range(pixel, white_range) for row in top_rows for pixel in row)
    green_count = sum(in_range(pixel, green_range) for row in top_rows for pixel in row)

    if red_count > yellow_count and red_count > white_count and red_count > green_count:
        return 'boss'
    elif yellow_count > red_count and yellow_count > white_count and yellow_count > green_count:
        return 'mvp'
    elif white_count > red_count and white_count > yellow_count and white_count > green_count:
        return 'normal'
    elif green_count > red_count and green_count > yellow_count and green_count > white_count:
        return 'event'
    else:
        return 'special'
    
def update_card_type(data):
    for card_id, card_info in data.items():
        # Check the 'name' field
        name = card_info.get('name')
        if name:
            if "Sealed" in name or "SLD" in name:
                card_info['type'] = 'sealed'
            elif "Enhanced" in name:
                card_info['type'] = 'enhanced'
            elif "Darklord Essence" in name:
                card_info['type'] = 'essence'

        # Check the 'id' field
        card_id = int(card_id)
        if card_id == 4559:
            card_info['type'] = 'morocc'
        elif card_id in {4018, 4059, 4235}:
            card_info['type'] = 'old'
        elif card_id in {31007, 31009, 31011, 31013, 31015}:
            card_info['type'] = 'collab'
        elif card_id in {101522, 101523, 101524, 101525, 101705, 101706, 101834, 101835, 101837}:
            card_info['type'] = 'book'
        elif card_id in {300513, 300445}:
            card_info['type'] = 'mvp'

    return data

def update_json_with_image_types(json_file_path, images_folder):
    # Load the JSON data
    with open(json_file_path, 'r', encoding='utf-8') as json_file:
        data = json.load(json_file)
    
    # Process each image
    for image_id in data.keys():
        image_path = os.path.join(images_folder, f"{image_id}.bmp")
        if os.path.exists(image_path):
            image_type = determine_type(image_path)
            data[image_id]['type'] = image_type
        else:
            print(f"Image {image_id}.bmp not found in {images_folder}")

    # Update card types based on conditions
    updated_data = update_card_type(data)
    
    # Save the updated JSON data
    with open(json_file_path, 'w', encoding='utf-8') as json_file:
        json.dump(data, json_file, ensure_ascii=False, indent=4)
        
    with open(json_file_path, 'w', encoding='utf-8') as json_file:
        json.dump(updated_data, json_file, ensure_ascii=False, indent=4)
    
    print(f"JSON file updated successfully at {json_file_path}")

# Example usage
if __name__ == '__main__':
    json_file_path = './card_data.json'
    images_folder = '../src/assets/card_original/'
    update_json_with_image_types(json_file_path, images_folder)
