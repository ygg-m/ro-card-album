import json
import os

def clean_drops_from_item(drops_from_item):
    """
    Clean each object in the dropsFromItem list to retain only 'sourceId', 'sourceName', and 'chance'.
    """
    cleaned_items = []
    for item in drops_from_item:
        cleaned_item = {
            'sourceId': item.get('sourceId'),
            'sourceName': item.get('sourceName'),
            'chance': item.get('chance')
        }
        cleaned_items.append(cleaned_item)
    return cleaned_items

def main():
    json_file_path = './card_data.json'
    
    # Read the existing JSON file
    if os.path.exists(json_file_path):
        with open(json_file_path, 'r', encoding='utf-8') as json_file:
            existing_data = json.load(json_file)
    else:
        raise FileNotFoundError(f"The file {json_file_path} does not exist.")

    # Iterate through each item in the existing data
    for id, item_data in existing_data.items():
        # Add the 'id' key
        item_data['id'] = id

        # Clean the 'dropsFromItem' field if it exists
        if 'dropsFromItem' in item_data:
            item_data['dropsFromItem'] = clean_drops_from_item(item_data['dropsFromItem'])

    # Write the updated data back to the JSON file
    with open(json_file_path, 'w', encoding='utf-8') as json_file:
        json.dump(existing_data, json_file, ensure_ascii=False, indent=4)
    
    print(f"JSON file cleaned and updated successfully at {json_file_path}")

if __name__ == '__main__':
    main()
