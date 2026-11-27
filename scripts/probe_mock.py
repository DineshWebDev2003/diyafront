from PIL import Image

im = Image.open(r"C:\xampp\htdocs\2027-matri\1000329544.png").convert("RGB")

regions = {
    "tr": (980, 40, 1210, 320),
    "left": (178, 330, 420, 620),
    "bl": (178, 600, 460, 768),
    "br": (960, 600, 1210, 768),
    "star": (1080, 560, 1210, 700),
}
for name, box in regions.items():
    crop = im.crop(box)
    crop.save(rf"C:\Users\DINESH\AppData\Local\Temp\opencode\preview_{name}.png")
    print(name, box, crop.size)
