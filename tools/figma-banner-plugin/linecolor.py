# 스킨 렌더링에서 선 색깔 하나를 뽑는다: 채도 있는 픽셀을 색상(hue) 구간으로 묶어
# 가장 많이 쓰인 구간의 대표색을 고르고, 밝은 회색 배경에서 보이도록 채도·명도를 보정한다.
import colorsys
from PIL import Image

def line_color(path):
    im = Image.open(path).convert("RGBA").resize((150, 360), Image.NEAREST)
    bins = {}
    for r, g, b, a in im.getdata():
        if a < 200: continue
        h, s, v = colorsys.rgb_to_hsv(r/255, g/255, b/255)
        if s < 0.25 or v < 0.2: continue
        k = int(h * 24) % 24
        w, hs, ss, vs = bins.get(k, (0, 0, 0, 0))
        bins[k] = (w + s*v*v, hs + h*s*v*v, ss + s*s*v*v, vs + v*s*v*v)
    if not bins: return None
    w, hs, ss, vs = max(bins.values(), key=lambda t: t[0])
    h, s, v = hs/w, ss/w, vs/w
    s = min(max(s, 0.45), 0.85)
    v = min(max(v, 0.6), 0.9)
    return [round(c, 3) for c in colorsys.hsv_to_rgb(h, s, v)]
