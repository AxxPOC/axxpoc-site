# -*- coding: utf-8 -*-
import re, os, glob

DONATE = "https://express.axxpoc.com/donate"
TELL = "tel:+17194255297"; PHONE = "+1 (719) 425-5297"; MAIL = "dispatch.axxguard@gmail.com"

def read(p): return open(p, encoding="utf-8").read()
def write(p, s): open(p, "w", encoding="utf-8").write(s)

g = {}
exec(read("build.py").split("open('_p1.json'")[0], g)   # page(), NAV, FOOT only; no file writes
NAV, FOOT = g["NAV"], g["FOOT"]

def emit_doc(body, title, meta):
    head = '<title>'+title+'</title><meta name="description" content="'+meta+'">'
    return ('<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            + head + '<link rel="icon" href="/assets/logo.jpg"><link rel="stylesheet" href="/css/style.css"></head><body>'
            + NAV + '<main>' + body + '</main>' + FOOT
            + '<script src="/js/main.js"></script><script src="/js/forms.js"></script></body></html>')

# ---------- redo index.html edits (they were clobbered) ----------
h = read("index.html")
h = h.replace('<div class="card"><h3>RideShip Rides</h3><p>Non-emergency passenger transportation for work, appointments and errands. $15 base fare plus $3 per mile, quoted before you pay.</p><a href="/rideship.html">Book a ride &rarr;</a></div>', '')
old_card = re.search(r'<div class="card"><h3>APOC Watch &amp; Alerts</h3>.*?</div>', h)
if old_card:
    h = h.replace(old_card.group(0),
        '<div class="card"><h3>PXTH Live Map &amp; Alerts</h3><p>Live traffic alerts, road closures, weather advisories and incident updates, '
        'plus PXTH: our live map of road hazards and closures, updated live and by community reports.</p>'
        '<a href="/alerts.html">See alerts &rarr;</a> <a href="https://map.axxpoc.com" style="margin-left:12px">Open the map &rarr;</a></div>')
h = h.replace('<p>All inbound calls and dispatch coordination for the entire company. Watch Commander: Deputy Chief J. Owens.</p></div>',
              '<p>All inbound calls and dispatch coordination for the entire company. Watch Commander: Deputy Chief J. Owens.</p><a href="/station-0000/">Station details &rarr;</a></div>')
h = h.replace('<p>Greater Colorado Springs. El Paso, Teller, Elbert and Douglas counties, with a 45-minute roadside response guarantee.</p><a href="/stations.html">Station details &rarr;</a></div>',
              '<p>Greater Colorado Springs. El Paso, Teller, Elbert and Douglas counties, with a 45-minute roadside response guarantee.</p><a href="/station-0001/">Station details &rarr;</a></div>')
h = h.replace('<p>Greater Pueblo. Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties.</p><a href="/stations.html">Station details &rarr;</a></div>',
              '<p>Greater Pueblo. Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties.</p><a href="/station-0002/">Station details &rarr;</a></div>')
write("index.html", h)

# ---------- rebuild station pages from edited NAV/FOOT ----------
exec(open("build7_stations.py").read())  # defines B0,B1,B2 bodies
emit_doc(B0, 'Regional Operations Center (Station 0000) | AxxPOC',
         'The AxxPOC Regional Operations Center: 24/7 dispatch for every AxxPOC service, emergency alerts and public information, based in Colorado Springs, CO.') \
  and None
os.makedirs("station-0000", exist_ok=True); write("station-0000/index.html", emit_doc(B0, 'Regional Operations Center (Station 0000) | AxxPOC', 'The AxxPOC Regional Operations Center: 24/7 dispatch for every AxxPOC service, emergency alerts and public information, based in Colorado Springs, CO.'))
os.makedirs("station-0001", exist_ok=True); write("station-0001/index.html", emit_doc(B1, 'Vanguard Station (Station 0001) | AxxPOC', 'Vanguard Station, AxxPOC Station 0001 and State Headquarters: 24/7 dispatch and roadside assistance for Greater Colorado Springs with a 45-minute response guarantee.'))
os.makedirs("station-0002", exist_ok=True); write("station-0002/index.html", emit_doc(B2, 'Frontier Station (Station 0002) | AxxPOC', 'Frontier Station, AxxPOC Station 0002: 24/7 dispatch and roadside assistance for Greater Pueblo and the surrounding counties.'))
