import json
import re
import os

def read_json(json_file):
    print(f"Reading JSON file: {json_file}")
    with open(json_file, 'r', encoding='utf-8') as file:
        data = json.load(file)
    print(f"JSON data loaded. Number of keys: {len(data)}")
    return data

def read_ts_file(ts_file):
    print(f"Reading TypeScript file: {ts_file}")
    with open(ts_file, 'r', encoding='utf-8') as file:
        content = file.read()
    print(f"TypeScript file read. Content length: {len(content)} characters")
    return content

def json_dumps_custom(obj):
    return json.dumps(obj, ensure_ascii=False).replace('"', "'")

def update_ts_with_json(ts_content, json_data):
    print("Updating TypeScript content with JSON data")
    changes_made = 0

    # Find the main object in the TypeScript file
    main_object_match = re.search(r'export const monster_data: MonsterData = {', ts_content)
    if not main_object_match:
        print("Error: Could not find the main object in the TypeScript file")
        return ts_content, 0

    start_index = main_object_match.end()
    end_index = ts_content.rfind('};')

    if end_index == -1:
        print("Error: Could not find the end of the main object")
        return ts_content, 0

    # Extract the content of the main object
    object_content = ts_content[start_index:end_index]

    for monster_id, monster_data in json_data.items():
        print(f"Processing monster ID: {monster_id}")
        escaped_id = re.escape(str(monster_id))
        pattern = r"'{}': {{([^}}]*)}}".format(escaped_id)

        match = re.search(pattern, object_content)
        if match:
            # Found existing monster, now update it
            existing_data = match.group(1)
            existing_dict = {key_value.split(': ')[0].strip().strip("'"): key_value.split(': ')[1].strip() for key_value in existing_data.split(',') if key_value}
            for key, value in monster_data.items():
                # Update only the existing keys or add new keys
                if key in existing_dict:
                    print(f"Updating {key} for monster {monster_id}")
                    if isinstance(value, str):
                        existing_dict[key] = f"'{value}'"
                    else:
                        existing_dict[key] = json_dumps_custom(value)
                else:
                    print(f"Adding new key {key} for monster {monster_id}")
                    existing_dict[key] = f"'{value}'" if isinstance(value, str) else json_dumps_custom(value)

            # Reconstruct the replacement string
            updated_monster_content = f"'{monster_id}': {{\n" + ',\n'.join(f"    {k}: {v}" for k, v in existing_dict.items()) + "\n  }"
            object_content = object_content.replace(match.group(0), updated_monster_content)
            changes_made += 1
            print(f"Updated existing monster: {monster_id}")
        else:
            # Monster not found, add new monster
            print(f"Monster not found, adding new monster: {monster_id}")
            new_monster_content = f",\n  '{monster_id}': {{\n"
            new_monster_content += ',\n'.join(f"    {k}: {v}" for k, v in monster_data.items()) + "\n  }"
            object_content += new_monster_content
            changes_made += 1

    # Reconstruct the TypeScript content
    updated_ts_content = (
        ts_content[:start_index] +
        object_content.strip() +
        ts_content[end_index:]
    )

    print(f"Total changes made: {changes_made}")
    return updated_ts_content, changes_made

def write_ts_file(ts_file, content):
    print(f"Writing updated content to TypeScript file: {ts_file}")
    with open(ts_file, 'w', encoding='utf-8') as file:
        file.write(content)
    print("File write complete")

def main(json_file, ts_file):
    json_file = os.path.abspath(json_file)
    ts_file = os.path.abspath(ts_file)

    print(f"JSON file path: {json_file}")
    print(f"TypeScript file path: {ts_file}")

    if not os.path.exists(json_file):
        print(f"Error: JSON file not found at {json_file}")
        return

    if not os.path.exists(ts_file):
        print(f"Error: TypeScript file not found at {ts_file}")
        return

    json_data = read_json(json_file)
    ts_content = read_ts_file(ts_file)
    updated_ts_content, changes_made = update_ts_with_json(ts_content, json_data)

    if changes_made > 0:
        write_ts_file(ts_file, updated_ts_content)
        print(f"Updated {ts_file} with data from {json_file}")
    else:
        print("No changes were made to the TypeScript file")

if __name__ == "__main__":
    json_file = r".\updated_elements.json"
    ts_file = r"D:\GitHub\ro-card-viewer\src\app\data\monster_data.ts"
    main(json_file, ts_file)
