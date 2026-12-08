from PIL import Image, ImageDraw
import numpy as np

st = Image.open("储能电池.png").convert("RGB")
a = np.asarray(st)

# Look only at the upper area (avoid the floor shadow at the bottom).
zone = a[300:2600, :, :]
mask = np.any(zone < 242, axis=2)  # pixels that are not near-white

col = mask.sum(axis=0)
row = mask.sum(axis=1)

# Find contiguous spans where the cabinet "exists" (many non-white pixels).
def spans(profile, min_frac):
    thr = profile.max() * min_frac
    idx = np.where(profile > thr)[0]
    groups = []
    if len(idx):
        start = idx[0]
        prev = idx[0]
        for x in idx[1:]:
            if x - prev > 40:
                groups.append((start, prev))
                start = x
            prev = x
        groups.append((start, prev))
    return groups

col_groups = spans(col, 0.25)
row_groups = spans(row, 0.25)
print("column groups (x):", col_groups[:6])
print("row groups (y, +300 offset):", [(g[0]+300, g[1]+300) for g in row_groups[:6]])

# Annotate a downscaled preview with the first (leftmost) cabinet group
if col_groups and row_groups:
    x0, x1 = col_groups[0]
    y0, y1 = row_groups[0][0]+300, row_groups[0][1]+300
    print("candidate rect:", (x0, y0, x1, y1), "size:", (x1-x0, y1-y0))
    prev = st.resize((1500, 845), Image.LANCZOS)
    d = ImageDraw.Draw(prev)
    sx, sy = 1500/6000, 845/3378
    d.rectangle([x0*sx, y0*sy, x1*sx, y1*sy], outline=(255, 0, 0), width=4)
    prev.save("detect-storage.png")
    print("preview saved")
