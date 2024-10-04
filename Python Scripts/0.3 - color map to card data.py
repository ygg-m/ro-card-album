import json

def load_color_map(color_map_file):
    """Load the color map from a JSON file."""
    try:
        with open(color_map_file, 'r') as f:
            color_map = json.load(f)
        print(f"Loaded color map with {len(color_map)} entries.")
        return color_map
    except FileNotFoundError:
        print(f"Error: Color map file {color_map_file} not found.")
        return {}

def update_card_data(card_data_file, color_map):
    """Update card_data.json with the 'element' field using the color map."""
    # Read the current contents of card_data.json
    try:
        with open(card_data_file, 'r', encoding='utf-8') as f:
            card_data = json.load(f)
    except FileNotFoundError:
        print(f"Error: Card data file {card_data_file} not found.")
        return
    
    # Backup the original file
    backup_file = card_data_file + '.bak'
    with open(backup_file, 'w', encoding='utf-8') as f:
        json.dump(card_data, f, indent=2)
    print(f"Backup of the card data created at {backup_file}")
    
    # Update each card entry in the card data
    for card_id, card_info in card_data.items():
        # Find the corresponding color for the card
        image_filename = f"{card_id}.bmp"
        if image_filename in color_map:
            element_color = color_map[image_filename]
            print(f"Updating card {card_id} with element color {element_color}")
            
            # Insert or update the 'element' field in the card data
            card_info['element'] = element_color
        else:
            print(f"Warning: No color found for card {card_id}")
    
    # Save the updated file
    with open(card_data_file, 'w', encoding='utf-8') as f:
        json.dump(card_data, f, indent=4, ensure_ascii=False)
    print(f"card_data.json updated successfully!")

# Usage
color_map_file = 'color_map.json'  # JSON file with extracted colors
card_data_file = 'card_data.json'  # Path to the JSON file containing card data

# Load color map from JSON
color_map = load_color_map(color_map_file)

# Update card_data.json with the 'element' field
if color_map:
    update_card_data(card_data_file, color_map)
