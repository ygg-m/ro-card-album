import os

# Read the contents of the .txt file
file_path = './name_table.txt'  
card_mapping = {}
with open(file_path, 'r', encoding='cp949') as file:
    for line in file:
        parts = [part for part in line.strip().split('#') if part]
        print(parts)
        if len(parts) == 2:
            card_id, card_name = parts
            card_mapping[card_name.lower()] = card_id
        else:
            print(f"Ignoring line: {line.strip()}")

# Path to the folder containing the images
image_folder = 'C:/Games/Ragnarök Online/kRO/data/texture/유저인터페이스/cardbmp' 

# Iterate over the files in the folder
for filename in os.listdir(image_folder):
    if filename.endswith('.bmp'): 
        file_parts = filename.split('.')
        card_id = file_parts[0]
        if card_id in card_mapping:
            new_filename = f"{card_mapping[card_id]}.{file_parts[1]}"
            os.rename(os.path.join(image_folder, filename), os.path.join(image_folder, new_filename))
            print(f"Renamed {filename} to {new_filename}")
        else:
            print(f"No mapping found for CardID {card_id} in the .txt file")
