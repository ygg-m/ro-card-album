import json
import re
from googletrans import Translator

# Initialize the translator
translator = Translator()

# Function to check if text contains non-English characters
def contains_non_english(text):
    # Regex to match non-English alphabet characters and various special characters
    non_english_regex = re.compile(r'[^a-zA-Z0-9\s.,!?\'"()\-+*/=<>^%&$#@{}\^[\]|\\:;~`]')
    return bool(non_english_regex.search(text))

# Function to translate text if it contains non-English characters
def translate_text_if_needed(text):
    if contains_non_english(text):
        print(f"Translating text: {text}")
        translation = translator.translate(text, dest='en')
        print(f"Translated to: {translation.text}")
        return translation.text
    return text

# Function to read the JSON file, translate if necessary, and add new keys
def process_json(json_path):
    with open(json_path, 'r', encoding='utf-8') as file:
        data = json.load(file)
    
    for key, value in data.items():
        print(f"Processing key: {key}")
        name = value.get('name', '')
        description = value.get('description', '')
        
        # Translate if needed and add new keys
        if name:
            name_translated = translate_text_if_needed(name)
            if name_translated != name:
                value['nameTranslated'] = name_translated
                print(f"Added nameTranslated for key {key}")

        if description:
            description_translated = translate_text_if_needed(description)
            if description_translated != description:
                value['descriptionTranslated'] = description_translated
                print(f"Added descriptionTranslated for key {key}")

    # Write the updated data back to the JSON file
    with open(json_path, 'w', encoding='utf-8') as file:
        json.dump(data, file, ensure_ascii=False, indent=4)
    
    print(f"JSON file updated successfully at {json_path}")

# Path to the JSON file
json_path = './card_data.json'

# Process the JSON file
process_json(json_path)
