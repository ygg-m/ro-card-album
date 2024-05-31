import re
import json

# Function to read the .txt file and extract IDs
def read_txt_file_and_extract_ids(txt_path):
    ids = {}
    with open(txt_path, 'r', encoding='utf-8') as file:
        for line in file:
            # Ignore comment lines
            if line.startswith("//"):
                continue
            # Extract ID
            match = re.match(r'(\d+)#(.+)#', line)
            if match:
                id_num = match.group(1)
                ids[id_num] = {"id": int(id_num)}
    return ids

# Function to write dictionary to JSON file
def write_dict_to_json(data, json_path):
    with open(json_path, 'w', encoding='utf-8') as json_file:
        json.dump(data, json_file, ensure_ascii=False, indent=4)

# Paths to the .txt file and the output JSON file
txt_path = './card_names.txt'
json_path = './card_data.json'

# Read the .txt file and extract IDs
ids_dict = read_txt_file_and_extract_ids(txt_path)

# Write the dictionary to a JSON file
write_dict_to_json(ids_dict, json_path)

print(f"JSON file created successfully at {json_path}")
