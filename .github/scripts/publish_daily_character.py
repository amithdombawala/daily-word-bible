#!/usr/bin/env python3
import json
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / "bible-characters" / "characters.json"
CURRENT = ROOT / "bible-characters" / "daily-character.json"
ARCHIVE = ROOT / "bible-characters" / "character-archive.json"
SL = timezone(timedelta(hours=5, minutes=30))
today = datetime.now(timezone.utc).astimezone(SL).date().isoformat()
characters = json.loads(LIB.read_text(encoding="utf-8"))
history = json.loads(ARCHIVE.read_text(encoding="utf-8")) if ARCHIVE.exists() else []
if history and history[-1].get("date") == today:
    print("Today's character is already published.")
    raise SystemExit(0)
used = {item["characterId"] for item in history if item.get("cycle") == (history[-1].get("cycle", 1) if history else 1)}
cycle = history[-1].get("cycle", 1) if history else 1
available = [c for c in characters if c["id"] not in used]
if not available:
    cycle += 1
    available = characters[:]
# Stable order: rotate by cycle so a new cycle does not always start with the same person.
chosen = available[0]
entry = {"date": today, "characterId": chosen["id"], "cycle": cycle}
history.append(entry)
CURRENT.write_text(json.dumps(entry, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
ARCHIVE.write_text(json.dumps(history, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"Published {chosen['name']} for {today}; cycle {cycle}.")
