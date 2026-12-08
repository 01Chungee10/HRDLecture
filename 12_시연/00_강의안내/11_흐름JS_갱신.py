#!/usr/bin/env python3
"""Mirror the authoritative JSON for file:// and static hosting."""
from pathlib import Path
import json
folder=Path(__file__).resolve().parent
flow=json.loads((folder/"01_시연흐름.json").read_text(encoding="utf-8"))
assert [s["id"] for s in flow["stages"]]==["start","research","needs","design","content","operations","evaluation","report"]
assert sum(s["minutes"] for s in flow["stages"])+flow.get("break",{}).get("minutes",0)==150
text=json.dumps(flow,ensure_ascii=False,indent=2)
(folder/"07_시연흐름.js").write_text("/* Generated from 01_시연흐름.json; run 11_흐름JS_갱신.py after updating it. */\nwindow.AX_DEMO_FLOW = "+text+";\n",encoding="utf-8",newline=chr(10))
print("07_시연흐름.js refreshed: 8 sections, 140 minutes + 10-minute break")
