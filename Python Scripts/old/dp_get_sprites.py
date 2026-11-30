import json
import os
import requests

# Paths
input_json_path = "../src/app/data/monster_data.json"
output_image_dir = "../src/assets/sprites/"
output_json_path = "../src/app/data/monster_data.json"

# Ensure the output directory exists
os.makedirs(output_image_dir, exist_ok=True)

# Function to download an image from a URL
def download_image(url, save_path):
    response = requests.get(url)
    if response.status_code == 200:
        with open(save_path, 'wb') as file:
            file.write(response.content)
        return True
    else:
        print(f"Failed to download image from {url}")
        return False

# Load JSON data
with open(input_json_path, 'r', encoding='utf-8') as file:
    data = json.load(file)

# Iterate through each monster ID and download the image
for monster_id, monster_info in data.items():
    print(f'Processing ID {monster_id}...')
    image_url = f"https://static.divine-pride.net/images/mobs/png/{monster_id}.png"
    image_save_path = os.path.join(output_image_dir, f"{monster_id}.png")
    
    # Download and save the image
    if download_image(image_url, image_save_path):
        # Update the JSON data with the image path
        relative_image_path = os.path.relpath(image_save_path, os.path.dirname(output_json_path))
        monster_info['sprite'] = relative_image_path

# Save the updated JSON data back to the file
with open(output_json_path, 'w', encoding='utf-8') as file:
    json.dump(data, file, indent=4)

print("Task completed.")
