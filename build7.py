# -*- coding: utf-8 -*-
import re, os, glob

DONATE = "https://express.axxpoc.com/donate"
PHONE = "+1 (719) 425-5297"; TELL = "tel:+17194255297"; MAIL = "dispatch.axxguard@gmail.com"

def read(p): return open(p, encoding="utf-8").read()
def write(p, s): open(p, "w", encoding="utf-8").write(s)

pages = [p for p in glob.glob("*.html") if p != "rideship.html"]

# ---------- global mechanical edits on every page ----------
for p in pages:
    h = read(p)
    # 1) nav + footer: remove RideShip links
    h = h.replace('<a href="/rideship.html">RideShip Rides</a>', '')
    h = h.replace('<a href="/rideship.html">RideShip Rides</a><br>', '')
    # 2) remove YouTube socials + button
    h = h.replace('<a href="https://www.youtube.com/@AxxNationLLC">YouTube</a>', '')
    h = h.replace('<a class="btn ghost" href="https://www.youtube.com/@AxxNationLLC">YouTube</a>', '')
    h = h.replace('<a href="https://www.youtube.com/@AxxNationLLC">YouTube &rarr;</a>', '')
    # 3) donate -> stripe (worker-hosted checkout page)
    h = h.replace("https://givebutter.com/apoc", DONATE)
    # 4) footer map label: APOC Watch Map -> PXTH Map
    h = h.replace(">APOC Watch Map<", ">PXTH Map<")
    write(p, h)

# ---------- index.html ----------
h = read("index.html")
# remove RideShip card (What we handle grid)
h = h.replace('<div class="card"><h3>RideShip Rides</h3><p>Non-emergency passenger transportation for work, appointments and errands. $15 base fare plus $3 per mile, quoted before you pay.</p><a href="/rideship.html">Book a ride &rarr;</a></div>', '')
# rename APOC Watch card + add PXTH wording and map link
old_card = re.search(r'<div class="card"><h3>APOC Watch &amp; Alerts</h3>.*?</div>', h).group(0)
new_card = ('<div class="card"><h3>PXTH Live Map &amp; Alerts</h3><p>Live traffic alerts, road closures, weather advisories and incident updates, '
            'plus PXTH: our live map of road hazards and closures, updated live and by community reports.</p>'
            '<a href="/alerts.html">See alerts &rarr;</a> <a href="https://map.axxpoc.com" style="margin-left:12px">Open the map &rarr;</a></div>')
h = h.replace(old_card, new_card)
# station cards: add links
h = h.replace('<p>All inbound calls and dispatch coordination for the entire company. Watch Commander: Deputy Chief J. Owens.</p></div>',
              '<p>All inbound calls and dispatch coordination for the entire company. Watch Commander: Deputy Chief J. Owens.</p><a href="/station-0000/">Station details &rarr;</a></div>')
h = h.replace('<p>Greater Colorado Springs. El Paso, Teller, Elbert and Douglas counties, with a 45-minute roadside response guarantee.</p><a href="/stations.html">Station details &rarr;</a></div>',
              '<p>Greater Colorado Springs. El Paso, Teller, Elbert and Douglas counties, with a 45-minute roadside response guarantee.</p><a href="/station-0001/">Station details &rarr;</a></div>')
h = h.replace('<p>Greater Pueblo. Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties.</p><a href="/stations.html">Station details &rarr;</a></div>',
              '<p>Greater Pueblo. Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties.</p><a href="/station-0002/">Station details &rarr;</a></div>')
write("index.html", h)

# ---------- about.html ----------
h = read("about.html")
h = h.replace("roadside assistance, security, investigations, community response, rides and delivery.",
              "roadside assistance, security, investigations, community response and delivery.")
write("about.html", h)

# ---------- dispatch.html ----------
h = read("dispatch.html")
h = h.replace("non-emergency welfare checks; rides when your car lets you down.",
              "non-emergency welfare checks.")
write("dispatch.html", h)

# ---------- gift-cards.html ----------
h = read("gift-cards.html")
h = h.replace("redeemable for roadside assistance, rides, delivery and more.", "redeemable for roadside assistance, delivery and more.")
h = h.replace("AxxPOC gift cards cover roadside assistance, rides, delivery and more", "AxxPOC gift cards cover roadside assistance, delivery and more")
write("gift-cards.html", h)

# ---------- self-help.html ----------
h = read("self-help.html")
h = h.replace("<option>Ride (RideShip)</option>", "")
write("self-help.html", h)

# ---------- alerts.html rewrite ----------
h = read("alerts.html")
h = h.replace('<div class="eyebrow">APOC Watch</div>', '<div class="eyebrow">Live alerts</div>')
h = h.replace('<div class="card"><h3>Watch the live map</h3><p>APOC Watch shows live incidents on the public map.</p><a href="https://map.axxpoc.com">Open the map &rarr;</a></div>',
              '<div class="card"><h3>PXTH live map</h3><p>PXTH is our live map of road hazards and closures, updated in real time and by community reports.</p><a href="https://map.axxpoc.com">Open the map &rarr;</a></div>')
h = h.replace('<p>Alerts also go out on our Facebook page and YouTube channel.</p><a href="https://www.facebook.com/profile.php?id=61591743189981">Facebook &rarr;</a> <a href="https://www.youtube.com/@AxxNationLLC">YouTube &rarr;</a>',
              '<p>Alerts also go out on our Facebook page.</p><a href="https://www.facebook.com/profile.php?id=61591743189981">Facebook &rarr;</a>')
write("alerts.html", h)

# ---------- stations.html: link each station card ----------
h = read("stations.html")
h = h.replace('Dispatch: +1 (719) 425-5297 &middot; dispatch.axxguard@gmail.com</div></div>',
              'Dispatch: +1 (719) 425-5297 &middot; dispatch.axxguard@gmail.com</div><a href="/station-0000/">Station details &rarr;</a></div>')
h = h.replace('Physical office is not yet open. 24/7 dispatch staffing continues.</div></div>',
              'Physical office is not yet open. 24/7 dispatch staffing continues.</div><a href="/station-0001/">Station details &rarr;</a></div>')
# second occurrence of that closing belongs to Frontier; handle by replacing once more carefully
i = h.find('Physical office is not yet open. 24/7 dispatch staffing continues.</div></div>')
if i >= 0:
    h = h[:i] + 'Physical office is not yet open. 24/7 dispatch staffing continues.</div><a href="/station-0002/">Station details &rarr;</a></div>' + h[i+len('Physical office is not yet open. 24/7 dispatch staffing continues.</div></div>'):]
write("stations.html", h)

# ---------- build the three station pages ----------
exec(open('build.py').read().split("open('_p1.json'")[0])  # page() helper + NAV/FOOT

def emit(slug, title, meta, body):
    html = page(slug.lstrip('/') + 'index.html' if False else 'index.html', title, meta, body)
    os.makedirs(slug, exist_ok=True)
    out = page('station-x/index.html' if False else 'station-x.html', title, meta, body)
    # page() builds a full document with /-rooted assets; write into folder
    write(os.path.join(slug, 'index.html'), out)

# ---- Station 0000: Regional Operations Center
B='''<section class="hero" style="padding-bottom:20px"><div class="wrap"><div class="eyebrow">Station 0000 &middot; Regional Operations Center</div><h1>Regional Operations Center</h1><p class="lead">Every call to AxxPOC starts here. The Regional Operations Center is the dispatch center for the entire company, staffed around the clock.</p></div></section><section><div class="wrap"><div class="grid g3"><div class="card"><div class="eyebrow">Status</div><h3>OPEN</h3><p>Staffed around the clock, every day of the year.</p></div><div class="card"><div class="eyebrow">Watch Commander</div><h3>Deputy Chief J. Owens</h3><p>Watch Commander, Regional Operations Center.</p></div><div class="card"><div class="eyebrow">Location</div><h3>Colorado Springs, CO</h3><p>Located inside the Vanguard Station building.</p></div></div><h2>What this station does</h2><div class="grid g2"><div class="card"><h3>Takes every call</h3><p>All inbound service requests and calls for service for the entire company come through this center.</p></div><div class="card"><h3>Dispatches every provider</h3><p>The center dispatches the providers needed for every call, from roadside to security.</p></div><div class="card"><h3>Publishes alerts</h3><p>Emergency alerts and public notifications for the communities we serve are issued here.</p></div><div class="card"><h3>Runs our pages</h3><p>The center manages our social media pages and public information.</p></div></div><h2 style="margin-top:36px">Dispatch line</h2><div class="callcard"><div><div class="lbl">24/7 Dispatch</div><div class="big"><a href="'''+TELL+'''" style="color:inherit">'''+PHONE+'''</a></div><div style="color:var(--muted);font-size:14px;margin-top:4px">'''+MAIL+'''</div></div></div><div class="note">For life-threatening emergencies, dial 911 to reach emergency services.</div></div></section>'''
emit('station-0000', 'Regional Operations Center (Station 0000) | AxxPOC', 'The AxxPOC Regional Operations Center: 24/7 dispatch for every AxxPOC service, emergency alerts and public information, based in Colorado Springs, CO.', B)

# ---- Station 0001: Vanguard
B='''<section class="hero" style="padding-bottom:20px"><div class="wrap"><div class="eyebrow">Station 0001 &middot; State Headquarters</div><h1>Vanguard Station</h1><p class="lead">&ldquo;Providing 24/7 lifeline services with professional excellence and mission-critical precision for the public welfare.&rdquo;</p></div></section><section><div class="wrap"><div class="grid g3"><div class="card"><div class="eyebrow">Status</div><h3>OPEN</h3><p>Physical office is not yet open. 24/7 dispatch staffing continues.</p></div><div class="card"><div class="eyebrow">Acting Watch Commander</div><h3>Deputy Chief K. Pischke</h3><p>Acting Watch Commander, Vanguard Station.</p></div><div class="card"><div class="eyebrow">Dispatch</div><h3>24/7 line</h3><p>+1 (719) 425-5297<br>dispatch.axxguard@gmail.com</p></div></div><h2>Service area</h2><p class="sub">Vanguard serves the Greater Colorado Springs and surrounding areas, covering El Paso, Teller, Elbert and Douglas counties.</p><p>We will service outside our service area for all services with a $5/mile fee from the intersection of Woodmen and Powers in Colorado Springs.</p><div class="card" style="margin-top:14px"><h3>45-minute response guarantee</h3><p>This station has a <strong style="color:var(--accent)">45-minute response time guarantee</strong> for roadside assistance in our service area: one of our personnel will arrive at your location within 45 minutes unless it is rush hour or during severe weather.</p></div><h2 style="margin-top:36px">Services at this station</h2><div class="grid g3"><div class="card"><h3>Dispatch</h3><p>24/7 dispatch for every request, any hour.</p><a href="/dispatch.html">How dispatch works &rarr;</a></div><div class="card"><h3>Roadside Assistance &amp; Towing</h3><p>Jump starts, tire changes, fuel delivery, lockouts and emergency towing.</p><a href="/roadside.html">Rates and details &rarr;</a></div><div class="card"><h3>Community Response</h3><p>Civilian Community Response Officers for disabled-vehicle support, traffic control and welfare checks.</p><a href="/community-response.html">Meet the CRU &rarr;</a></div><div class="card"><h3>Security &amp; Investigations</h3><p>Private security coordination and private investigation services through AxxGuard.</p><a href="/self-help.html">Request service &rarr;</a></div></div><h2 style="margin-top:36px">Station providers</h2><div class="grid g2"><div class="card"><h3>AxxAssist</h3><p>A subsidiary of Axx Public Operations Center and our main roadside provider.</p></div><div class="card"><h3>2 Bros Tows</h3><p>An AxxPOC partner and our main towing provider at the Vanguard Station.</p></div><div class="card"><h3>Broside Assistance</h3><p>An AxxPOC partner and one of our roadside assistance providers.</p></div><div class="card"><h3>AxxGuard</h3><p>A subsidiary of Axx Public Operations Center and our main security and private investigations provider.</p></div></div><p class="sub" style="margin-top:18px">Want to become a partner provider? <a href="/partners.html">Contact us here &rarr;</a></p><h2 style="margin-top:36px">Hours &amp; appointments</h2><table class="rates"><tr><th>Public hours</th><th>Status</th></tr><tr><td>Monday &ndash; Friday</td><td>CLOSED</td></tr><tr><td>Saturday</td><td>CLOSED</td></tr><tr><td>Sunday</td><td>CLOSED</td></tr></table><p><strong>Staffing hours:</strong> 24/7 operations. Continuous dispatch monitoring and emergency response availability.</p><p class="note">Once our physical office opens to the public, we will announce our hours. Appointments will not be required during public hours.</p><div class="note">For life-threatening emergencies, dial 911 to reach emergency services.</div></div></section>'''
emit('station-0001', 'Vanguard Station (Station 0001) | AxxPOC', 'Vanguard Station, AxxPOC Station 0001 and State Headquarters: 24/7 dispatch and roadside assistance for Greater Colorado Springs with a 45-minute response guarantee.', B)

# ---- Station 0002: Frontier
B='''<section class="hero" style="padding-bottom:20px"><div class="wrap"><div class="eyebrow">Station 0002 &middot; Full Service</div><h1>Frontier Station</h1><p class="lead">&ldquo;Providing 24/7 lifeline services with professional excellence and mission-critical precision for the public welfare.&rdquo;</p></div></section><section><div class="wrap"><div class="grid g3"><div class="card"><div class="eyebrow">Status</div><h3>OPEN</h3><p>Physical office is not yet open. 24/7 dispatch staffing continues.</p></div><div class="card"><div class="eyebrow">Acting Watch Commander</div><h3>Chief J. Brandt</h3><p>Acting Watch Commander, Frontier Station.</p></div><div class="card"><div class="eyebrow">Dispatch</div><h3>24/7 line</h3><p>+1 (719) 425-5297<br>dispatch.axxguard@gmail.com</p></div></div><h2>Service area</h2><p class="sub">Frontier serves the Greater Pueblo and surrounding areas, covering Pueblo, Otero, Fremont, Las Animas, Huerfano, Crowley and Bent counties.</p><div class="card" style="margin-top:14px"><h3>Coverage note</h3><p>This location is currently only providing roadside assistance and does <strong>not</strong> offer the 45-minute guarantee.</p></div><h2 style="margin-top:36px">Services at this station</h2><div class="grid g3"><div class="card"><h3>Dispatch</h3><p>24/7 dispatch for every request, any hour.</p><a href="/dispatch.html">How dispatch works &rarr;</a></div><div class="card"><h3>Roadside Assistance</h3><p>Jump starts, tire changes, fuel delivery and lockout assistance.</p><a href="/roadside.html">Rates and details &rarr;</a></div></div><h2 style="margin-top:36px">Hours &amp; appointments</h2><table class="rates"><tr><th>Public hours</th><th>Status</th></tr><tr><td>Monday &ndash; Friday</td><td>CLOSED</td></tr><tr><td>Saturday</td><td>CLOSED</td></tr><tr><td>Sunday</td><td>CLOSED</td></tr></table><p><strong>Staffing hours:</strong> 24/7 operations. Continuous dispatch monitoring and emergency response availability.</p><p class="note">Once our physical office opens to the public, we will announce our hours. Appointments may be required during public hours.</p><div class="note">For life-threatening emergencies, dial 911 to reach emergency services.</div></div></section>'''
emit('station-0002', 'Frontier Station (Station 0002) | AxxPOC', 'Frontier Station, AxxPOC Station 0002: 24/7 dispatch and roadside assistance for Greater Pueblo and the surrounding counties.', B)

# ---------- sitemap ----------
s = read("sitemap.xml")
s = s.replace("<url><loc>https://axxpoc.com/rideship.html</loc></url>", "")
add = "".join('<url><loc>https://axxpoc.com/station-000%d/</loc></url>' % i for i in range(3))
s = s.replace("</urlset>", add + "</urlset>")
write("sitemap.xml", s)

# ---------- delete rideship page ----------
if os.path.exists("rideship.html"): os.remove("rideship.html")

# ---------- verification ----------
bad = []
for p in glob.glob("*.html") + [os.path.join(d, "index.html") for d in ("station-0000","station-0001","station-0002")]:
    t = read(p).lower()
    for word in ("rideship", "youtube", "givebutter"):
        if word in t: bad.append((p, word))
    if "apoc watch" in t and p != "reviews.html": bad.append((p, "apoc watch"))
print("BAD:", bad)
for d in ("station-0000","station-0001","station-0002"):
    print(d, os.path.getsize(os.path.join(d,"index.html")))
