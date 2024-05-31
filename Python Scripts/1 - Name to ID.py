import os
import re
import shutil

# Function to read the .txt file and create a list of tuples (ID, Name)
def read_txt_file(txt_path):
    id_name_list = []
    with open(txt_path, 'r', encoding='utf-8') as file:
        for line in file:
            # Ignore comment lines
            if line.startswith("//"):
                continue
            # Extract ID and Name
            match = re.match(r'(\d+)#(.+)#', line)
            if match:
                id_num = match.group(1)
                name = match.group(2)
                id_name_list.append((id_num, name))
    return id_name_list

# Function to copy image files with new names based on IDs to the output folder
def copy_image_files(input_folder, output_folder, id_name_list):
    # Ensure the output folder exists
    os.makedirs(output_folder, exist_ok=True)
    
    for filename in os.listdir(input_folder):
        name, ext = os.path.splitext(filename)
        for id_num, name_entry in id_name_list:
            if name == name_entry:
                new_filename = f"{id_num}{ext}"
                old_file_path = os.path.join(input_folder, filename)
                new_file_path = os.path.join(output_folder, new_filename)
                shutil.copyfile(old_file_path, new_file_path)
                print(f"Copied: {filename} to {new_filename}")

# Paths to the .txt file and the folder containing images
txt_path = './card_names.txt'
input_folder = 'C:/Games/Ragnarök Online/kRO/data/texture/유저인터페이스/cardbmp'
output_folder = 'D:/GitHub/ro-card-viewer/src/assets/card_original'

# Read the .txt file to get the ID and Name mapping
id_name_mapping = read_txt_file(txt_path)

# Copy the image files with new names based on the ID and Name mapping to the output folder
copy_image_files(input_folder, output_folder, id_name_mapping)
