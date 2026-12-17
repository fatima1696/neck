import json
import re
from pathlib import Path
import requests

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "assets" / "fetched"
MANIFEST_PATH = OUT_DIR / "manifest.json"

BIOICONS_TARGETS = {
    "brain": [
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/neuroscience/brain-sagittal.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/neuroscience/brain.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/neuroscience/brain-lateral.svg",
    ],
    "neuron": [
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/neuroscience/neuron.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/neuroscience/synapse.svg",
    ],
    "spine": [
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/musculoskeletal/vertebra.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/musculoskeletal/spine.svg",
    ],
    "blood_vessel": [
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/cardiovascular/blood-vessel.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/cardiovascular/artery.svg",
    ],
    "red_blood_cell": [
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/cardiovascular/red-blood-cell.svg",
        "https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/cardiovascular/erythrocyte.svg",
    ],
}


def sanitize_svg_for_remotion(svg_text: str, accent_hex: str = "#f59e0b") -> str:
    cleaned = re.sub(r"<\?xml.*?\?>", "", svg_text, flags=re.DOTALL)
    cleaned = re.sub(r"<!DOCTYPE.*?>", "", cleaned, flags=re.DOTALL)
    cleaned = re.sub(r"<!--.*?-->", "", cleaned, flags=re.DOTALL).strip()
    if "<svg" not in cleaned:
        return ""
    if "viewBox" not in cleaned:
        cleaned = cleaned.replace("<svg", '<svg viewBox="0 0 128 128"', 1)
    cleaned = re.sub(r'stroke="#000000"', f'stroke="{accent_hex}"', cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r'stroke="black"', f'stroke="{accent_hex}"', cleaned, flags=re.IGNORECASE)
    return cleaned


def discover_bioicons_catalog():
    try:
        r = requests.get("https://raw.githubusercontent.com/duerrsimon/bioicons/main/static/icons/icons.json", timeout=12)
        if r.status_code == 200:
            return r.json()
    except Exception as exc:
        print(f"[fetch] BioIcons catalog lookup skipped: {exc}")
    return None


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    catalog = discover_bioicons_catalog()
    fetched = {}

    for key, urls in BIOICONS_TARGETS.items():
        saved = None
        for url in urls:
            try:
                resp = requests.get(url, timeout=10)
                if resp.status_code == 200 and "<svg" in resp.text:
                    clean = sanitize_svg_for_remotion(resp.text)
                    if clean:
                        dst = OUT_DIR / f"{key}.svg"
                        dst.write_text(clean, encoding="utf-8")
                        saved = f"assets/fetched/{key}.svg"
                        print(f"[fetch] Downloaded {key}.svg from {url}")
                        break
            except Exception:
                continue

        if not saved and isinstance(catalog, list):
            for entry in catalog:
                name = str(entry.get("name", "")).lower()
                if key.split("_")[0] in name:
                    cat_url = entry.get("url") or entry.get("svg_url")
                    if cat_url and str(cat_url).startswith("http"):
                        try:
                            r2 = requests.get(cat_url, timeout=10)
                            if r2.status_code == 200 and "<svg" in r2.text:
                                clean = sanitize_svg_for_remotion(r2.text)
                                if clean:
                                    dst = OUT_DIR / f"{key}.svg"
                                    dst.write_text(clean, encoding="utf-8")
                                    saved = f"assets/fetched/{key}.svg"
                                    print(f"[fetch] Matched catalog icon for {key} -> {cat_url}")
                                    break
                        except Exception:
                            continue

        fetched[key] = saved or ""

    payload = json.dumps({"source": "BioIcons (CC0/CC-BY/MIT, no API key)", "assets": fetched}, indent=2) + "\n"
    MANIFEST_PATH.write_text(payload, encoding="utf-8")
    ok_count = sum(1 for v in fetched.values() if v)
    print(f"[fetch] Completed free zero-key fetch: {ok_count}/{len(fetched)} BioIcons SVGs saved.")


if __name__ == "__main__":
    main()
