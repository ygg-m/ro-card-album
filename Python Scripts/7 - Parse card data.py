import json
import re

def process_descriptions(data):
    for key, value in data.items():
        # Check if "description" field exists
        description = value.get("description")
        if description:
            # Remove Item Type
            patterns_type = [
                r"Class:\^\d+Card(?: )?\^\d+",
                r"Class: \^\d+Card(?: )?\^\d+",
                r"Class :\^\d+Card(?: )?\^\d+",
                r"Class : \^\d+Card(?: )?\^\d+",

                r"Type:\^\d+Card(?: )?\^\d+",
                r"Type: \^\d+Card(?: )?\^\d+",
                r"Type :\^\d+Card(?: )?\^\d+",
                r"Type : \^\d+Card(?: )?\^\d+",

                r"Type:\^\d+Miscellaneous\^\d+",
                r"Type: \^\d+Miscellaneous\^\d+",
                r"Type :\^\d+Miscellaneous\^\d+",
                r"Type : \^\d+Miscellaneous\^\d+",

                r"Type:Card",
                r"Type: Card",
                r"Type :Card",
                r"Type : Card",

                r"Series:\^\d+Card(?: )?\^\d+",
                r"Series: \^\d+Card(?: )?\^\d+",
                r"Series :\^\d+Card(?: )?\^\d+",
                r"Series : \^\d+Card(?: )?\^\d+",

                r"계열:\^\d+카드(?: )?\^\d+",
                r"계열: \^\d+카드(?: )?\^\d+",
                r"계열 :\^\d+카드(?: )?\^\d+",
                r"계열 : \^\d+카드(?: )?\^\d+",

                r"系列:\^\d+カード(?: )?\^\d+",
                r"系列: \^\d+カード(?: )?\^\d+",
                r"系列 :\^\d+カード(?: )?\^\d+",
                r"系列 : \^\d+カード(?: )?\^\d+",
            ]
            for pattern in patterns_type:
                description = remove_pattern(description, pattern)

            # Get Compound on Info
            patterns_compound = [
                r"Class:\^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class: \^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class :\^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class : \^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Class:\^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class: \^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class :\^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Class : \^\d+(?!Card)(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Class:(?!Card)(\w+(?:\s*\(\w+\))*)",
                r"Class: (?!Card)(\w+(?:\s*\(\w+\))*)",
                r"Class :(?!Card)(\w+(?:\s*\(\w+\))*)",
                r"Class : (?!Card)(\w+(?:\s*\(\w+\))*)",
                
                r"Compound on:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound on: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound on :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound on : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Compound On:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound On: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound On :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound On : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Compounds On:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds On: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds On :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds On : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Compounds On:(\w+(?:\s*\(\w+\))*)",
                r"Compounds On: (\w+(?:\s*\(\w+\))*)",
                r"Compounds On :(\w+(?:\s*\(\w+\))*)",
                r"Compounds On : (\w+(?:\s*\(\w+\))*)",

                r"Compounds:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compounds : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Compound:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Compound : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Location:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Location: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Location :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Location : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Device:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Device: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Device :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Device : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Jobs:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Jobs: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Jobs :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"Jobs : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"Slot Into:(\w+(?:\s*\(\w+\))*)",
                r"Slot Into: (\w+(?:\s*\(\w+\))*)",
                r"Slot Into :(\w+(?:\s*\(\w+\))*)",
                r"Slot Into : (\w+(?:\s*\(\w+\))*)",

                r"장착:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"장착: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"장착 :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"장착 : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",

                r"装備:\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"装備: \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"装備 :\^\d+(\w+(?:\s*\(\w+\))*)\^\d+",
                r"装備 : \^\d+(\w+(?:\s*\(\w+\))*)\^\d+",


            ]
            for pattern in patterns_compound:
                description = remove_pattern(description, pattern, data=value, key="compositionPos")

            # Remove Weight
            patterns_weight = [
                r"Weight:\^\d+\^\d+",
                r"Weight: \^\d+\^\d+",
                r"Weight: \^\d+\^\d+",
                r"Weight : \^\d+\^\d+",

                r"Weight:\d",
                r"Weight: \d",
                r"Weight :\d",
                r"Weight : \d",
                
                r"weight:\^\d+\^\d+",
                r"weight: \^\d+\^\d+",
                r"weight: \^\d+\^\d+",
                r"weight : \^\d+\^\d+",

                r"weight:\d",
                r"weight: \d",
                r"weight :\d",
                r"weight : \d",

                r"무게:\^\d+\^\d+",
                r"무게: \^\d+\^\d+",
                r"무게 :\^\d+\^\d+",
                r"무게 : \^\d+\^\d+",

                r"重量:\^\d+\^\d+",
                r"重量: \^\d+\^\d+",
                r"重量 :\^\d+\^\d+",
                r"重量 : \^\d+\^\d+",
            ]
            for pattern in patterns_weight:
                description = remove_pattern(description, pattern)

            # Things that do not make sense
            patterns_nonsense = [
                r"Attack:\^\d+\d\^\d+",
                r"Attack: \^\d+\d\^\d+",
                r"Attack :\^\d+\d\^\d+",
                r"Attack : \^\d+\d\^\d+",

                r"Property:\^\d+\w+\^\d+",
                r"Property: \^\d+\w+\^\d+",
                r"Property :\^\d+\w+\^\d+",
                r"Property : \^\d+\w+\^\d+",

                r"Attack:\d+",
                r"Attack: \d+",
                r"Attack :\d+",
                r"Attack : \d+",

                r"Property:\w+",
                r"Property: \w+",
                r"Property :\w+",
                r"Property : \w+",

                r"\^ffffff_\^000000\n",
                r"\^FFFFFF_\^000000",

                r"\n\^000000\n/A\n",

                r"^\n",

                r"Weapon Level: \d",
            ]
            for pattern in patterns_nonsense:
                description = remove_pattern(description, pattern)
  
            # Remove duplicates
            description = re.sub(r'\r\n', '\n', description)
            description = re.sub(r'\r\n\r\n', '\n', description)
            description = re.sub(r'  +', '', description)
            description = re.sub(r'\n+', '\n', description)

            # Rewritte
            data[key]["description"] = description

    return data

def remove_pattern(string, pattern, data=None, key=None):
    matches = re.findall(pattern, string)
    if key:
        for match in matches:
            data[key] = match
    string = re.sub(pattern, "", string)
    return string

def main():
    # Path to the JSON file
    json_file_path = './card_data.json'

    # Read the JSON data from the file
    with open(json_file_path, 'r', encoding='utf-8') as file:
        data = json.load(file)

    # Process descriptions
    processed_data = process_descriptions(data)

    # Write the updated JSON data back to the file
    with open(json_file_path, 'w', encoding='utf-8') as file:
        json.dump(processed_data, file, ensure_ascii=False, indent=4)

    print("Descriptions processed successfully.")

if __name__ == '__main__':
    main()
