"""Trailer v24: copy/convert photos (repo + staged Mac LUMINOS folder) to public/tr/p_*.jpg (gitignored).
usage: python3 scripts/v24_photos.py <Mac LUMINOS staged dir> <repo root>"""
import sys, os
from PIL import Image
import pillow_heif
pillow_heif.register_heif_opener()
MAC, REPO = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "tr")
P = {
    "hk_night": "@photos/luminos-guide-hong-kong-night.webp", "hk_peak": "@photos/hong-kong.jpg",
    "hk_port": "@photos/luminos-hong-kong-port-skyline.webp", "hk_flag": "@photos/luminos-guide-hong-kong-street-flag.webp",
    "hk_street": "@photos/luminos-guide-hong-kong-street.webp", "airwallex": "@photos/visite-airwallex/accueil-airwallex-enseigne-murale.webp",
    "airwallex2": "@photos/visite-airwallex/presentoirs-airwallex-capital-hong-kong.webp", "card_app": "@photos/hong-kong-business-account-card-app.webp",
    "gz_night": "@photos/guangzhou.jpg", "yiwu": "@photos/yiwu-night.jpg", "airport": "@photos/china-arrivals.jpg",
    "ailoun_kit": "@photos/coffret-retouche.jpeg", "ailoun": "@photos/team-ailoun.webp", "support": "@photos/team-support.webp",
    "lina_cert": "@photos/certificat.jpeg", "kit": "@kit.jpg", "foreigner": "@photos/china/foreigner-application-v2.webp",
    "tax_bureau": "@photos/china/tax-bureau-yuexiu.webp", "licence": "@photos/china/business-licence-v2.webp",
    "harbour": "Vue urbaine - lac - STRU0900.JPG", "hsbc": "Enseigne bancaire HSBC - 2026-07-29 - IMG_E8196.JPG",
    "office": "IMG_0436.HEIC", "office_empty": "IMG_E0465.HEIC", "team_work": "HISW4975.PNG", "ailoun_desk": "IMG_E0557.HEIC",
}
CUT = {"trio": "@photos/luminos-approach-team-cutout.webp", "ailoun_phone": "@photos/luminos-approach-ailoun-only.webp"}
def src(p): return os.path.join(REPO, p[1:]) if p.startswith("@") else os.path.join(MAC, p)
for k, p in P.items():
    im = Image.open(src(p)).convert("RGB"); im.thumbnail((2200, 2200)); im.save(os.path.join(OUT, f"p_{k}.jpg"), quality=90)
for k, p in CUT.items():
    im = Image.open(src(p)).convert("RGBA"); im.thumbnail((1600, 1600)); im.save(os.path.join(OUT, f"p_{k}.png"))
print("ok")
