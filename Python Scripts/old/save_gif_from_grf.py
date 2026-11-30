import pyautogui
import pygetwindow as gw
import time

# print(pyautogui.position())

# Function to check if a pop-up window is present
def is_popup_present(title):
    windows = gw.getWindowsWithTitle(title)
    return len(windows) > 0

def get_gifs():
    for i in range(1729):
        while is_popup_present('Information'):
            pyautogui.moveTo(2769, 648)
            pyautogui.click()
            time.sleep(1)  

        while is_popup_present('Confirm Save As'):
            pyautogui.press('enter')
            time.sleep(0.5)
            pyautogui.moveTo(3041, 588)
            pyautogui.click()
            time.sleep(0.5)
            pyautogui.moveTo(1967, 1035)
            pyautogui.click()
            time.sleep(0.5)
            pyautogui.press('down')
            time.sleep(0.5)


        # Press on GRF Editor
        pyautogui.moveTo(2661, 200)
        pyautogui.doubleClick()
        time.sleep(0.5)

        # Press button : Convert to GIF
        pyautogui.moveTo(2644, 202)
        pyautogui.click()
        time.sleep(1)

        # Press Enter
        pyautogui.press('enter')
        time.sleep(0.5)

        # Press on GRF Editor
        pyautogui.moveTo(2661, 200)
        pyautogui.doubleClick()
        time.sleep(0.5)

        # Select next image
        pyautogui.press('down')
        time.sleep(0.5)

    
get_gifs()