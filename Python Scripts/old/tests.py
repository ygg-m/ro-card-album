import json

def remove_keys_from_json(json_data):
    for key, value in json_data.items():
        if isinstance(value, dict):
            if 'unidDescription' in value:
                del value['unidDescription']
            if 'unidResName' in value:
                del value['unidResName']
            if 'unidName' in value:
                del value['unidName']
            json_data[key] = value
    return json_data

# Read JSON file
with open('../card_data.json', 'r', encoding='utf-8') as file:
    data = json.load(file)

# Remove specified keys
modified_data = remove_keys_from_json(data)

# Write modified data back to the JSON file
with open('modified_data.json', 'w', encoding='utf-8') as file:
    json.dump(modified_data, file, ensure_ascii=False, indent=4)

print("Keys removed successfully!")
