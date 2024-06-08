import json
import os

def update_card_prefix_to_suffix(json_file_path):
    # Read the existing JSON file
    if not os.path.exists(json_file_path):
        raise FileNotFoundError(f"JSON file not found at {json_file_path}")

    with open(json_file_path, 'r', encoding='utf-8') as json_file:
        data = json.load(json_file)

    # Process each entry
    for item in data.values():
        card_prefix = item.get('cardPrefix')
        if card_prefix:
            if 'of' in card_prefix:
                # If "of" is in cardPrefix, keep it as cardPrefix
                item['cardPrefix'] = card_prefix
            else:
                # If "of" is not in cardPrefix, move it to cardSuffix and remove cardPrefix
                item['cardSuffix'] = card_prefix
                del item['cardPrefix']

    # Write the updated data back to the JSON file
    with open(json_file_path, 'w', encoding='utf-8') as json_file:
        json.dump(data, json_file, ensure_ascii=False, indent=4)

    print(f"JSON file updated successfully at {json_file_path}")

# Example usage
if __name__ == '__main__':
    json_file_path = './card_data.json'
    update_card_prefix_to_suffix(json_file_path)
