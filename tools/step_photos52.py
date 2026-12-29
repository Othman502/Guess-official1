# GB-52 photo audit: sharper governorate photos, replace B&W portraits,
# engravings, satellite and crowd/street shots, and show photos uncropped.
import json
import os
import shutil
from PIL import Image

GOVSRC = "/workspace/live_mod/fix52/govsrc"
AUDIT = "/workspace/live_mod/fix52/audit"
REPL = "/workspace/live_mod/fix52/repl"

# Bad governorate-game photos -> replacement file, new Arabic name, hint.
REPLACE = {
    "damascus-3": (os.path.join(AUDIT, "5c29bea2eaee9f02"), "جبل قاسيون", "الجبل المطل على دمشق من الشمال، وتظهر منه أحياء المدينة والسفوح الصخرية."),
    "damascus-4": (os.path.join(GOVSRC, "damascus-1.jpg"), "الجامع الأموي الكبير", "أحد أقدم وأشهر المساجد في العالم الإسلامي، يتوسط المدينة القديمة بساحته الرخامية الواسعة."),
    "aleppo-3": (os.path.join(AUDIT, "be79485ea7e2b6da"), "تلال جبل حلب", "تلال كلسية وسهول زراعية في ريف حلب الشمالي."),
    "aleppo-4": (os.path.join(GOVSRC, "aleppo-1.jpg"), "قلعة حلب", "قلعة حلب من أشهر القلاع في العالم، وتقوم على تل مرتفع في وسط مدينة حلب."),
    "homs-4": (os.path.join(AUDIT, "b803ec75ee2b7c47"), "ريف حمص", "سهول وحقول في ريف حمص تحت سماء شتوية."),
    "hama-4": (os.path.join(GOVSRC, "hama-1.jpg"), "نواعير حماة", "نواعير خشبية تاريخية على نهر العاصي في مدينة حماة."),
    "tartus-1": (os.path.join(REPL, "arwad.jpg"), "جزيرة أرواد", "الجزيرة الوحيدة المأهولة في سوريا، تقع قبالة ساحل طرطوس."),
    "tartus-4": (os.path.join(REPL, "arwad2.jpg"), "مرفأ أرواد", "قوارب ومبانٍ على ساحل جزيرة أرواد قبالة طرطوس."),
    "idlib-4": (os.path.join(GOVSRC, "idlib-5.jpg"), "بساتين الزيتون في إدلب", "أشجار زيتون على التربة الحمراء في الوديان المحيطة بإدلب."),
    "daraa-4": (os.path.join(AUDIT, "9f6a404c275a1dc6"), "تل الحارة", "تل الحارة في حوران، من المعالم الطبيعية البارزة في محافظة درعا."),
    "suwayda-4": (os.path.join(AUDIT, "65717e4a80f28a25"), "قلعة صلخد", "قلعة صلخد الأثرية على تل مرتفع في محافظة السويداء."),
    "quneitra-5": (os.path.join(GOVSRC, "quneitra-1.jpg"), "مرتفعات الجولان", "مرتفعات وهضاب الجولان في محافظة القنيطرة."),
    "raqqa-4": (os.path.join(AUDIT, "f4f12a1d75f88118"), "نهر الفرات في الرقة", "مياه نهر الفرات عند مدينة الرقة."),
    "raqqa-5": (os.path.join(GOVSRC, "raqqa-3.jpg"), "بحيرة الأسد", "بحيرة الأسد وسد الفرات في محافظة الرقة."),
    "rif-dimashq-5": (os.path.join(GOVSRC, "rif-dimashq-3.jpg"), "وادي الزبداني وبلودان", "وادي الزبداني وبلودان في ريف دمشق، منطقة تشتهر بالبساتين والجبال."),
    "hasakah-4": (os.path.join(AUDIT, "0d3b9712f9704681"), "جبل كوكب", "جبل كوكب في محافظة الحسكة."),
}


def _save_jpeg(src, dest, max_w=1280):
    im = Image.open(src).convert("RGB")
    if im.width > max_w:
        h = round(im.height * max_w / im.width)
        im = im.resize((max_w, h), Image.Resampling.LANCZOS)
    im.save(dest, "JPEG", quality=86, optimize=True)
    return im.size


def apply_photos52(site):
    gov_dir = os.path.join(site, "images", "governorates")
    meta_path = os.path.join(site, "data", "governorates", "landmarks.json")
    meta = json.load(open(meta_path, encoding="utf8"))
    by_id = {x["id"]: x for x in meta}
    upgraded = 0
    replaced = []
    for name in sorted(os.listdir(gov_dir)):
        if not name.endswith(".jpg"):
            continue
        pid = name[:-4]
        dest = os.path.join(gov_dir, name)
        if pid in REPLACE:
            src, title, hint = REPLACE[pid]
            size = _save_jpeg(src, dest)
            item = by_id.get(pid)
            if item:
                item["landmarkNameAr"] = title
                item["hintAr"] = hint
                item["photoType"] = "landmark"
            replaced.append((pid, size))
            continue
        src = os.path.join(GOVSRC, name)
        if os.path.exists(src):
            im = Image.open(src)
            if im.width >= 800:
                _save_jpeg(src, dest)
                upgraded += 1
    with open(meta_path, "w", encoding="utf8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print("governorate photos upgraded", upgraded, "replaced", len(replaced), replaced)

    css_path = os.path.join(site, "assets", "lm-overrides.css")
    css = open(css_path, encoding="utf8").read()
    begin = "/* ===== lm: photo contain ===== */"
    end = "/* ===== end photo contain ===== */"
    if begin in css:
        css = css[:css.index(begin)].rstrip() + css[css.index(end) + len(end):]
    css = css.rstrip() + "\n" + CSS
    open(css_path, "w", encoding="utf8").write(css)


CSS = """
/* ===== lm: photo contain ===== */
/* Show the whole photo inside its frame, with a neutral letterbox. */
.portrait,
.review-list img,
.search-item img,
.search-detail-portrait img,
.encyclopedia-list img,
.odd-face img,
.map-governor img,
.tourney-photo,
.status-card img,
.structure-group img,
.org-card img,
.structure-encyc-card img,
.whoami-reveal img,
.order-card img,
.big-photo,
.gov-photo-frame img,
.gov-photo-card img,
.gov-photo-banner-main,
.lm-place-figure img,
.lm-q-photo img {
  object-fit: contain !important;
  object-position: center center !important;
}
.portrait-frame,
.search-detail-portrait,
.gov-photo-frame,
.gov-photo-card,
.gov-photo-banner,
.lm-place-figure,
.lm-q-photo {
  background: #fbf9f4 !important;
}
.gov-photo-banner-ambient {
  object-fit: cover;
}
/* ===== end photo contain ===== */
"""
