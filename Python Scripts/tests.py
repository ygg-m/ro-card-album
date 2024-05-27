import json

# Function to remove specific keys from the dictionary
def remove_image_keys(card_data):
    for card_id, card_info in card_data.items():
        if 'card_image_HD' in card_info:
            del card_info['card_image_HD']
        if 'card_image_SD' in card_info:
            del card_info['card_image_SD']
    return card_data

# Load JSON data from file
with open('./card_data.json', 'r', encoding='utf-8') as json_file:
    card_data = json.load(json_file)

# Remove the 'card_image_HD' and 'card_image_SD' keys
modified_card_data = remove_image_keys(card_data)

# Save the modified JSON data back to the same file
with open('cards.json', 'w', encoding='utf-8') as json_file:
    json.dump(modified_card_data, json_file, indent=2)

print("Successfully removed 'card_image_HD' and 'card_image_SD' keys and updated the JSON file.")
