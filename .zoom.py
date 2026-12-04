from PIL import Image
im = Image.open("verify-headless-final.png")
im.crop((0, 300, 400, 705)).resize((800, 810), Image.LANCZOS).save("verify-zoom-left.png")
im.crop((864, 300, 1264, 705)).resize((800, 810), Image.LANCZOS).save("verify-zoom-right.png")
print("ok")
