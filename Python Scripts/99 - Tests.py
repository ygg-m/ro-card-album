import os
import shutil
from pathlib import Path

def compare_and_copy(folder1, folder2, output_folder):
    # Create output folder if it doesn't exist
    Path(output_folder).mkdir(parents=True, exist_ok=True)

    # Get sets of filenames from both folders
    files1 = set(os.listdir(folder1))
    files2 = set(os.listdir(folder2))

    # Find files unique to each folder
    unique_to_folder1 = files1 - files2
    unique_to_folder2 = files2 - files1

    # Copy unique files from folder1 to output
    for file in unique_to_folder1:
        shutil.copy2(os.path.join(folder1, file), os.path.join(output_folder, file))
        print(f"Copied {file} from folder1 to output")

    # Copy unique files from folder2 to output
    for file in unique_to_folder2:
        shutil.copy2(os.path.join(folder2, file), os.path.join(output_folder, file))
        print(f"Copied {file} from folder2 to output")

# Example usage
folder1 = "C:/Games/Ragnarök Online/kRO/data/texture/유저인터페이스/cardbmp"
folder2 = "D:/GitHub/ro-card-viewer/src/assets/card/card_jpg"
output_folder = "./output_folder"

compare_and_copy(folder1, folder2, output_folder)