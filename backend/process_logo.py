from PIL import Image
import os

input_path = r"C:\Users\MSI\.gemini\antigravity\brain\3bc6e005-cc03-44b4-8f03-65d54e8c9fbf\uploaded_image_1769003415301.png"
output_path = r"c:\Users\MSI\movie-app-final\src\assets\logo.png"

try:
    img = Image.open(input_path)
    img = img.convert("RGBA")
    
    datas = img.getdata()
    
    new_data = []
    for item in datas:
        # Change all white (also shades of whites)
        # to transparent
        if item[0] > 200 and item[1] > 200 and item[2] > 200:
            new_data.append((255, 255, 255, 0))
        else:
            new_data.append(item)
    
    img.putdata(new_data)
    img.save(output_path, "PNG")
    print("Logo processed and saved to assets/logo.png")
except Exception as e:
    print(f"Error: {e}")
