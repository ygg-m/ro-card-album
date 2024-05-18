import json

def transform_data(input_data):
    transformed_data = {}
    for key, value in input_data.items():
        transformed_item = {
            "id": value["id"],
            "dbname": value["dbname"],
            "name": value["name"],
            "sprite": value["sprite"],
            "mvp": value["stats"]["mvp"]
        }
        transformed_data[key] = transformed_item
    return transformed_data

def main():
    input_file_path = "../src/app/data/monster_data.json"
    output_file_path = "../src/app/data/monster_data_transformed.json"

    # Read the input JSON file
    with open(input_file_path, "r") as input_file:
        data = json.load(input_file)

    # Transform the data
    transformed_data = transform_data(data)

    # Write the transformed data to a new JSON file
    with open(output_file_path, "w") as output_file:
        json.dump(transformed_data, output_file, indent=4)

if __name__ == "__main__":
    main()
