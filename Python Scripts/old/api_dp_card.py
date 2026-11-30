import requests
import json

def get_ids_from_json_file(file_path):
    with open(file_path, 'r', encoding='utf-8') as file:
        content = json.load(file)
    
    # Extract the IDs from the JSON content
    ids = content.get("array", [])
    if not ids:
        raise ValueError('No IDs found in the JSON file under the key "array".')
    
    return ids

def fetch_data_from_api(id):
    api_key = '56247d13ab43293febb5f636d247389f'
    url = f'https://divine-pride.net/api/database/item/{id}?apiKey={api_key}'
    response = requests.get(url)
    
    if response.status_code == 200:
        data = response.json()
        return {
            'id': data.get('id'),
            'aegisName': data.get('aegisName'),
            'name': data.get('name'),
            'unidName': data.get('unidName'),
            'resName': data.get('resName'),
            'unidResName': data.get('unidResName'),
            'description': data.get('description'),
            'unidDescription': data.get('unidDescription'),
            "compositionPos": data.get('compositionPos')
        }
    else:
        print(f"Failed to fetch data for ID {id}: {response.status_code}")
        return None

def main():
    json_file_path = 'image_files.json'
    output_json_file = 'card_data_raw.json'
    
    ids = get_ids_from_json_file(json_file_path)
    result_data = {}

    for id in ids:
        print(f"Processing ID {id}...")
        data = fetch_data_from_api(id)
        if data:
            result_data[id] = {
                'aegisName': data['aegisName'],
                'name': data['name'],
                'unidName': data['unidName'],
                'resName': data['resName'],
                'unidResName': data['unidResName'],
                'description': data['description'],
                'unidDescription': data['unidDescription'],
                'compositionPos': data['compositionPos']
            }
    
    with open(output_json_file, 'w', encoding='utf-8') as json_file:
        json.dump(result_data, json_file, ensure_ascii=False, indent=4)
    
    print(f"Data has been written to {output_json_file}")

if __name__ == '__main__':
    main()
