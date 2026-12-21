import glob, os
DONATE = "https://express.axxpoc.com/donate"
def read(p): return open(p, encoding="utf-8").read()
def write(p, s): open(p, "w", encoding="utf-8").write(s)
targets = glob.glob("*.html") + glob.glob("station-*/index.html")
for p in targets:
    h = read(p)
    h = h.replace('<a href="/rideship.html">RideShip Rides</a>', '')
    h = h.replace('<a href="/rideship.html">RideShip Rides</a><br>', '')
    h = h.replace('<a href="https://www.youtube.com/@AxxNationLLC">YouTube</a>', '')
    h = h.replace('<a class="btn ghost" href="https://www.youtube.com/@AxxNationLLC">YouTube</a>', '')
    h = h.replace("https://givebutter.com/apoc", DONATE)
    h = h.replace(">APOC Watch Map<", ">PXTH Map<")
    write(p, h)
h = read("dispatch.html")
h = h.replace("non-emergency welfare checks; rides when your car lets you down.", "non-emergency welfare checks.")
write("dispatch.html", h)
# verify
bad = {}
for p in targets:
    t = read(p).lower()
    for w in ("rideship", "youtube", "givebutter", "apoc watch map"):
        if w in t: bad.setdefault(p, []).append(w)
print("BAD:", bad)
print("dispatch rides-phrase:", read("dispatch.html").count("rides when your car"))
print("alerts PXTH:", read("alerts.html").count("PXTH"), "| alerts eyebrow:", "Live alerts" in read("alerts.html"))
