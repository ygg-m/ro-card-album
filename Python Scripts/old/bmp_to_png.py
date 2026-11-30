import os
from PIL import Image

def convert_bmp_to_png(input_folder, output_folder):
    # Create the output folder if it doesn't exist
    if not os.path.exists(output_folder):
        os.makedirs(output_folder)

    # Loop through each file in the input folder
    for filename in os.listdir(input_folder):
        # Check if the file is a BMP image
        if filename.endswith(".bmp"):
            # Open the BMP image
            bmp_path = os.path.join(input_folder, filename)
            with Image.open(bmp_path) as img:
                # Convert and save the image as PNG
                png_path = os.path.join(output_folder, os.path.splitext(filename)[0] + ".png")
                img.save(png_path, "PNG")
                print(f"Converted {filename} to {png_path}")

# Specify the input and output folders
input_folder = "../src/assets/card_original"
output_folder = "../src/assets/card_png"

# Convert BMP images to PNG
convert_bmp_to_png(input_folder, output_folder)