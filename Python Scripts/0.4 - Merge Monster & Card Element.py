import json

# Read the card data
with open('card_data.json', 'r', encoding='utf-8') as f:
    card_data = json.load(f)

# Read the monster data
with open('monster_data.json', 'r', encoding='utf-8') as f:
    monster_data = json.load(f)

# Process each card
for card_id, card_info in card_data.items():
    monster_elements = set()
    monster_element_levels = set()

    for monster_id in card_info.get('dropFrom', []):
        monster = monster_data.get(monster_id)
        if monster:
            monster_elements.add(monster.get('element'))
            monster_element_levels.add(monster.get('elementLevel'))

    # Add the new information to the card data
    card_info['monsterElements'] = list(monster_elements)
    card_info['monsterElementLevels'] = list(monster_element_levels)

# Write the updated card data back to a file
with open('updated_card_data.json', 'w', encoding='utf-8') as f:
    json.dump(card_data, f, indent=4, ensure_ascii=False)

print("Processing complete. Updated data written to 'updated_card_data.json'.")
