import os
import json

def get_image_files(folder_path):
    image_files = []
    # Check if the folder exists
    if os.path.exists(folder_path):
        # List all files in the folder
        files = os.listdir(folder_path)
        # Filter out only the image files (extensions: jpg, jpeg, png, bmp, gif)
        image_extensions = ['.jpg', '.jpeg', '.png', '.bmp', '.gif']
        for file in files:
            file_path = os.path.join(folder_path, file)
            # Check if it's a file and has a valid image extension
            if os.path.isfile(file_path) and os.path.splitext(file)[1].lower() in image_extensions:
                # Split the file name and extension
                file_name, file_extension = os.path.splitext(file)
                # Encode the filename to cp949
                encoded_file_name = file_name.encode('cp949', 'ignore').decode('cp949')
                image_files.append(encoded_file_name)
    else:
        print("Folder does not exist.")
    return image_files


# Specify the folder path
folder_path = "./src/assets/upscale"  # Update with your folder path

# Get the list of image files
image_files = get_image_files(folder_path)

# Create a dictionary with the image filenames
data = {"image_files": image_files}

# Specify the output JSON file path
output_ts_file = "./src/app/data/image_files.ts"  # Update with your desired JSON file path

# Write the array to a TypeScript file
with open(output_ts_file, "w", encoding="utf-8") as ts_file:
    ts_file.write("export const imageFiles: string[] = [\n")
    for image_file in image_files:
        ts_file.write(f'  "{image_file}",\n')
    ts_file.write("];\n")

print(f"TypeScript file '{output_ts_file}' created with the array of image filenames.")