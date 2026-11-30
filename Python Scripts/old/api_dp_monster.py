import json
import requests

def get_monster_info(monster_id):
    api_key = '56247d13ab43293febb5f636d247389f'
    url = f'https://divine-pride.net/api/database/monster/{monster_id}?apiKey={api_key}'
    response = requests.get(url)
    if response.status_code == 200:
        return response.json()
    else:
        print(f"Failed to fetch data for ID {monster_id}, Status code: {response.status_code}")
        return None

def process_card_data(input_file, output_file):
    # Load the input JSON file with utf-8 encoding
    with open(input_file, 'r', encoding='utf-8') as file:
        card_data = json.load(file)

    enhanced_data = {}

    for card_id, card_info in card_data.items():
        drop_from = card_info.get("dropFrom", [])
        monster_data = []
        for monster_id in drop_from:
            print(f"Processing ID {monster_id}...")
            monster_info = get_monster_info(monster_id)
            if monster_info:
                # Extract the required fields
                enhanced_data[monster_id] = {
                    "id": monster_info.get("id"),
                    "dbname": monster_info.get("dbname"),
                    "name": monster_info.get("name"),
                    "sprite": monster_info.get("sprite"),
                    "stats": monster_info.get("stats"),
                    "spawn": monster_info.get("spawn"),
                    "description": monster_info.get("description"),
                    "sounds": monster_info.get("sounds"),
                    "drops": monster_info.get("drops"),
                    "mapDrops": monster_info.get("mapDrops"),
                    "mvpdrops": monster_info.get("mvpdrops"),
                    "skill": monster_info.get("skill"),
                    "propertyTable": monster_info.get("propertyTable"),
                    "mvp": monster_info.get("mvp"),
                    "slaves": monster_info.get("slaves"),
                    "metamorphosis": monster_info.get("metamorphosis"),
                }

    # Save the enhanced data to a new JSON file with utf-8 encoding
    with open(output_file, 'w', encoding='utf-8') as file:
        json.dump(enhanced_data, file, indent=4, ensure_ascii=False)

if __name__ == "__main__":
    input_file = '../src/app/data/card_data.json'
    output_file = '../src/app/data/monster_data.json'
    process_card_data(input_file, output_file)
    print(f"Enhanced data has been saved to {output_file}")
