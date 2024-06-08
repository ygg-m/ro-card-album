import requests
import json
import os

def get_ids_from_json_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as file:
        content = json.load(file)
    
    # Extract the IDs from the JSON content
    ids = list(content.keys())
    if not ids:
        raise ValueError('No IDs found in the JSON file.')
    
    return ids

def fetch_data_from_api(id):
    api_key = '56247d13ab43293febb5f636d247389f'
    url = f'https://divine-pride.net/api/database/item/{id}?apiKey={api_key}'
    response = requests.get(url)
    
    if response.status_code == 200:
        data = response.json()
        card_prefix = data.get('cardPrefix', '')
        card_data = {
            'id': data.get('id'),
            'aegisName': data.get('aegisName'),
            'name': data.get('name'),
            'resName': data.get('resName'),
            'description': data.get('description'),
            'dropsFromItem': [
                {
                    'sourceId': item.get('sourceId'),
                    'sourceName': item.get('sourceName'),
                    'chance': item.get('chance')
                }
                for item in data.get('itemSummonInfoContainedIn', [])
            ]
        }
        
        if 'of' in card_prefix:
            card_data['cardSuffix'] = card_prefix
        else:
            card_data['cardPrefix'] = card_prefix
        
        return card_data
    else:
        print(f"Failed to fetch data for ID {id}: {response.status_code}")
        return None

def main():
    json_file_path = './card_data.json'
    
    # Read the existing JSON file
    if os.path.exists(json_file_path):
        with open(json_file_path, 'r', encoding='utf-8') as json_file:
            existing_data = json.load(json_file)
    else:
        existing_data = {}

    # Get IDs from the existing JSON data
    ids = get_ids_from_json_file(json_file_path)

    for id in ids:
        print(f"Processing ID {id}...")
        data = fetch_data_from_api(id)
        if data:
            existing_data[id] = {
                'id': data['id'],
                'aegisName': data['aegisName'],
                'name': data['name'],
                'resName': data['resName'],
                'description': data['description'],
                'dropsFromItem': data['dropsFromItem']
            }
            # Add cardPrefix or cardSuffix based on condition
            if 'cardPrefix' in data:
                existing_data[id]['cardPrefix'] = data['cardPrefix']
            if 'cardSuffix' in data:
                existing_data[id]['cardSuffix'] = data['cardSuffix']

    # Write the updated data back to the JSON file
    with open(json_file_path, 'w', encoding='utf-8') as json_file:
        json.dump(existing_data, json_file, ensure_ascii=False, indent=4)
    
    print(f"JSON file updated successfully at {json_file_path}")

if __name__ == '__main__':
    main()
