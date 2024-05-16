import requests
import json
from bs4 import BeautifulSoup

# Load existing JSON data
def load_json(file_path):
    with open(file_path, 'r', encoding='utf-8') as file:
        data = json.load(file)
    return data

# Save JSON data
def save_json(data, file_path):
    with open(file_path, 'w', encoding='utf-8') as file:
        json.dump(data, file, ensure_ascii=False, indent=4)

# Scrape the date added
def get_date(soup):
    date_element = soup.find('a', href=lambda href: href and "/database/history?date=" in href)
    if date_element:
        return date_element.text.strip()
    return None

# Scrape the monster IDs
def get_monsters(soup):
    monsters = []
    td_elements = soup.find_all('td')
    for td in td_elements:
        span_elements = td.find_all('span')
        for span in span_elements:
            a_elements = span.find_all('a', href=lambda href: href and "/database/monster" in href)
            for a in a_elements:
                monster_id = a['href'].split('/')[-2]
                monsters.append(monster_id)
    return monsters

def get_prefix(soup):
    prefix = None
    table = soup.find('table', {'class': 'table table-bordered table-striped table-condensed table-full table-small-text'})
    if table:
        rows = table.find_all('tr')
        for row in rows:
            th = row.find('th')
            if th and 'Prefix' in th.text:
                td = row.find('td', {'class': 'right'})
                if td:
                    prefix = td.text.strip()
                break
    return prefix

# Scrape the page and get additional information
def scrape_page(id):
    url = f"https://www.divine-pride.net/database/item/{id}"
    response = requests.get(url)
    if response.status_code == 200:
        soup = BeautifulSoup(response.content, 'html.parser')
        date_added = get_date(soup)
        drop_from = get_monsters(soup)
        prefix = get_prefix(soup)
        return date_added, drop_from, prefix
    else:
        print(f"Failed to fetch data for ID {id}: {response.status_code}")
        return None, None
    

# Main function
def main():
    json_file_path = './test_card_data_raw.json'  # Update with your JSON file path
    data = load_json(json_file_path)
    
    for id in data:
        print(f"Processing ID {id}...")
        date_added, drop_from, prefix = scrape_page(id)
        if date_added:
            data[id]['dateAdded'] = date_added
        if drop_from:
            data[id]['dropFrom'] = drop_from
        if prefix:
            data[id]['prefix'] = prefix

    save_json(data, json_file_path)
    print(f"Data has been updated and saved to {json_file_path}")

if __name__ == '__main__':
    main()
