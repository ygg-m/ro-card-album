from PIL import Image
import os

def remove_colors_and_make_transparent(input_folder, output_folder, colors_to_remove):
    # Create the output folder if it doesn't exist
    if not os.path.exists(output_folder):
        os.makedirs(output_folder)

    # Loop through each file in the input folder
    for filename in os.listdir(input_folder):
        # Check if the file is an image
        if filename.endswith(".png") or filename.endswith(".jpg") or filename.endswith(".bmp"):
            # Open the image
            image_path = os.path.join(input_folder, filename)
            with Image.open(image_path) as img:
                # Convert image to RGBA mode (if not already in that mode)
                img = img.convert("RGBA")
                # Get the image data as a list of tuples
                image_data = list(img.getdata())
                # Initialize a list to store updated image data
                updated_image_data = []
                # Iterate over each pixel in the image
                for pixel in image_data:
                    # Check if the pixel color matches any of the colors to remove
                    if pixel[:3] not in colors_to_remove:
                        # If not, keep the pixel color and set alpha channel to 255 (fully opaque)
                        updated_image_data.append(pixel[:3] + (255,))
                    else:
                        # If it matches, set alpha channel to 0 (fully transparent)
                        updated_image_data.append(pixel[:3] + (0,))
                # Update the image data
                img.putdata(updated_image_data)
                # Save the image with transparency
                output_path = os.path.join(output_folder, filename)
                img.save(output_path)
                print(f"Processed {filename} and saved as {output_path}")

# Specify the input and output folders
input_folder = "./cardpng"
output_folder = "./cardpng_transparent"

# Specify the colors to remove in RGB format (e.g., magenta, cyan)
colors_to_remove = [
    (252, 4, 252),
    (254, 2, 254),
    (255, 0, 255),
    (255, 1, 255),
    (217, 63, 153),
    (248, 8, 248),
    (252, 109, 171),
    (184, 77, 117),
    (233, 18, 189),
    (254, 6, 254),
    (169, 91, 187), # Card 4425
    (197, 137, 223),
    (168, 117, 111),
    (152, 118, 84),
    # Start of Brown Mess -- Card 4420
    # (168, 117, 101),
    # (172, 136, 103),
    # (189, 141, 114), 
    # (212, 151, 91), TODO DEAL WITH IT IN ANOTHER WAY
    # (204, 148, 91), Fucking color is on the card image
    # (212, 156, 105),
    # (204, 148, 91),
    # End of Brown Mess -- Card 4420
    (165, 152, 148), # Card 4447
    (248, 15, 237), # Card 4506
    (234, 8, 233), # Card 4511
    (247, 146, 203), # Card 4512
    (260, 17, 245), # Card 4516
    (229, 56, 221), # Card 4518
    # (167, 150, 177), # Card 4526 TODO Fucking color is on the card image
    (167, 152, 174), # Card 4527
    (226, 116, 216), # Card 4533
    (254, 1, 254), # Card 45??
    (241, 23, 252), # Card 4633
    (252, 0, 252), # Card 4633
    (185, 69, 245), # Card 300016
    (185, 135, 195), # Card 300016
    (241, 15, 248), # Card 300227

    ]  # RGB values 

# Remove the specified colors and make them transparent in images
remove_colors_and_make_transparent(input_folder, output_folder, colors_to_remove)
