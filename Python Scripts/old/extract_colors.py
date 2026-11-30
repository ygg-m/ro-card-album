import json
import re

# Function to extract color codes from description strings
def extract_color_codes(description):
    # Regular expression to find color codes with pattern "^000000"
    color_pattern = r'\^([0-9a-fA-F]{6})'
    # Find all matches of color pattern in description
    color_matches = re.findall(color_pattern, description)
    # Return unique color codes
    return list(set(color_matches))

# Load JSON data from file
with open('./card_data.json', 'r', encoding='utf-8') as json_file:
    data = json.load(json_file)

# Dictionary to store unique color codes
unique_colors = {}

# Iterate through each ID in the JSON data
for id_, info in data.items():
    # Get the description for the current ID
    description = info.get('description', '')
    # Extract color codes from the description
    colors = extract_color_codes(description)
    # Update unique_colors dictionary with the extracted color codes
    for color in colors:
        unique_colors[color] = True

# Write unique color codes to another file
with open('unique_colors.txt', 'w', encoding='utf-8') as color_file:
    for color in unique_colors.keys():
        color_file.write(color + '\n')
