import os
from PIL import Image

# Function to convert BMP files to JPEG and save them in the output folder
def convert_bmp_to_jpeg(input_folder, output_folder):
    # Ensure the output folder exists
    os.makedirs(output_folder, exist_ok=True)
    
    for filename in os.listdir(input_folder):
        # Check if the file is a BMP file
        if filename.lower().endswith('.bmp'):
            bmp_path = os.path.join(input_folder, filename)
            # Open the BMP file
            with Image.open(bmp_path) as img:
                # Create the new filename with .jpg extension
                jpeg_filename = f"{os.path.splitext(filename)[0]}.jpg"
                jpeg_path = os.path.join(output_folder, jpeg_filename)
                # Convert to JPEG and save to the output folder
                img.convert('RGB').save(jpeg_path, 'JPEG')
                print(f"Converted: {filename} to {jpeg_filename}")

# Paths to the input folder containing BMP images and the output folder for JPEG images
input_folder = 'D:/GitHub/ro-card-viewer/src/assets/card_original'
output_folder = 'D:/GitHub/ro-card-viewer/src/assets/card_jpg'

# Convert BMP files to JPEG and save them in the output folder
convert_bmp_to_jpeg(input_folder, output_folder)
