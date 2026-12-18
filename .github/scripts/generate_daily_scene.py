import base64, json, os, re, subprocess, urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[2]
TODAY = datetime.now(ZoneInfo("Asia/Colombo"))
year, month, day = TODAY.year, TODAY.month, TODAY.day

def extract_js_array(source, marker):
    # app.js stores this array as JSON-compatible JavaScript. Use its
    # explicit top-level terminator so nested related-verse arrays cannot
    # confuse a hand-written bracket scanner.
    marker_start = source.index(marker) + len(marker)
    end = source.find(chr(10) + "];", marker_start)
    if end == -1:
        raise RuntimeError("Could not locate end of verses array in app.js")
    payload = source[marker_start:end + 2].strip()
    try:
        return json.loads("[" + payload)
    except json.JSONDecodeError as exc:
        raise RuntimeError(
            f"Could not parse daily verses in app.js: {exc}"
        ) from exc

def todays_verse():
    app = (ROOT / "app.js").read_text(encoding="utf-8")
    if year == 2027 and 1 <= month <= 6:
        raw = (ROOT / f"reading-plan-2027-{month:02d}.js").read_text(encoding="utf-8")
        payload = raw[raw.index("export default") + len("export default"):].strip().rstrip(";").strip()
        plan = json.loads(payload)
        item = next((x for x in plan["items"] if int(x["day"]) == day), None)
        if not item: raise RuntimeError("No verse for today's reading-plan date")
        return item["ref"], item.get("title", ""), item.get("text", "")
    verses = extract_js_array(app, "const verses = [")
    if month == 12:
        item = next((v for v in verses if str(v.get("month", "")).lower() == "december" and int(v.get("day", 0)) == day), None)
        if item: return item["ref"], item.get("en", ""), item.get("si", "")
    if not verses: raise RuntimeError("No daily verses available")
    day_start = datetime(year, month, day, tzinfo=ZoneInfo("Asia/Colombo"))
    day_index = int(day_start.timestamp() // 86400) % len(verses)
    item = verses[day_index]
    return item["ref"], item.get("en", ""), item.get("si", "")

ref, summary, verse_text = todays_verse()
prompt = (
 "Create a clean, photorealistic, cinematic biblical-era photograph that visually depicts the central event or message of this Bible passage. "
 f"Scene context only: {summary or verse_text[:900]}. "
 "Historically plausible ancient Near Eastern setting, authentic period clothing and architecture, "
 "natural human expressions, reverent dramatic cinematic lighting, rich realistic textures, wide landscape composition. "
 "The image must look like a real film still, with the biblical scene filling the entire frame. "
 "Keep every surface completely free of markings. Do not render ANY writing or graphic elements: "
 "no text, no letters, no words, no numbers or digits, no dates, no verse references, no captions, "
 "no subtitles, no typography, no signs, no labels, no signatures, no stamps, no symbols, no logos, "
 "no watermarks, no borders, and no UI. In particular, do not include stray numerals such as 21. "
 "Only the photographic biblical scene, with no overlays or added elements."
)
account, token = os.environ["CLOUDFLARE_API_ACCOUNT_ID"], os.environ["CLOUDFLARE_API_TOKEN"]
url = f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/@cf/black-forest-labs/flux-1-schnell"

# Reject generated images if OCR detects stray digits or text-like markings.
# This prevents a hallucinated "21" from being published as the daily scene.
image_bytes = None
for attempt in range(1, 7):
    attempt_prompt = prompt + (
        " Absolutely no visible text-like marks, numerals, handwriting, "
        "or watermark-like shapes anywhere in the image."
    )
    payload = json.dumps({"prompt": attempt_prompt, "steps": 4}).encode()
    req = urllib.request.Request(url, data=payload, headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=300) as response:
        data = json.loads(response.read().decode())
    if not data.get("success"):
        raise RuntimeError("Cloudflare generation failed: " + json.dumps(data.get("errors", [])))
    image_b64 = data.get("result")
    if isinstance(image_b64, dict):
        image_b64 = image_b64.get("image")
    if not isinstance(image_b64, str) or not image_b64:
        raise RuntimeError("Cloudflare returned no image data")
    candidate = base64.b64decode(image_b64)
    if len(candidate) < 10000:
        raise RuntimeError("Generated image looks incomplete")

    ocr = subprocess.run(
        ["tesseract", "stdin", "stdout", "--psm", "11"],
        input=candidate, capture_output=True, check=False
    )
    detected_text = ocr.stdout.decode("utf-8", errors="ignore").strip()
    if ocr.returncode == 0 and not re.search(r"\\d", detected_text):
        image_bytes = candidate
        break
    print(f"Rejected generated image {attempt}/6: OCR detected possible text/numerals: {detected_text[:100]!r}")

if image_bytes is None:
    raise RuntimeError("All generated images contained possible text/numerals; refusing to publish a watermarked scene.")

(ROOT / "daily-scene.png").write_bytes(image_bytes)
(ROOT / "daily-scene-meta.json").write_text(json.dumps({"date": TODAY.strftime("%Y-%m-%d"), "reference": ref, "style": "realistic-cinematic-bible-scene", "textOverlay": False, "ocrChecked": True}, ensure_ascii=False, indent=2) + chr(10), encoding="utf-8")
print(f"Generated scene for {TODAY:%Y-%m-%d} — {ref} ({len(image_bytes)} bytes)")
