import json
import requests
from bs4 import BeautifulSoup

# Load JSON data from the monster_data.json file with UTF-8 encoding
with open('monster_data.json', 'r', encoding='utf-8') as file:
    data = json.load(file)

# A dictionary to store already mapped elements
mapped_elements = {}

# Function to get the element name and level from the webpage
def get_element_info(monster_id):
    url = f"https://www.divine-pride.net/database/monster/{monster_id}"
    response = requests.get(url)

    if response.status_code == 200:
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Find all <td> elements
        td_elements = soup.find_all('td')

        # Loop through all <td> elements and filter based on class containing "property_"
        for td in td_elements:
            class_name = td.get('class')
            if class_name and any(f'property_' in cls for cls in class_name):
                span = td.find('span')
                if span:
                    element_name = span.text.split()[0]  
                    level = span.text.split()[-1]  
                    return element_name, level

    return None, None

# Process each entry in the JSON data
for key, value in data.items():
    monster_id = value['id']  # Use the "id" field from JSON

    # Check if the element is already mapped
    if value['element'] in mapped_elements:
        print(f"Using cached value for element ID {value['element']}: {mapped_elements[value['element']]}")
        value['element'] = mapped_elements[value['element']]['element']
        value['level'] = mapped_elements[value['element']]['level']
    else:
        print(f"Scraping data for monster ID {monster_id}...")
        # Perform scraping only if the element is not already mapped
        element_name, level = get_element_info(monster_id)
        if element_name:
            print(f"Found element: {element_name} with level: {level}")
            # Update the element to the name found
            value['element'] = element_name  # Set the element name (only first part)
            value['level'] = level  # Store level separately
            # Store the mapping for future reference
            mapped_elements[value['element']] = {
                'element': element_name,
                'level': level
            }
        else:
            print(f"Could not find data for monster ID {monster_id}. Skipping...")

# Save output
output = 'updated_elements.json'
with open(output, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=4)
print(json.dumps(data, indent=4))
