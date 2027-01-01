"""quellen/*.txt + daten/goethe_b1.json  ->  daten/verben.js, daten/nomen.js

Aynı zamanda doğrulama yapar: Goethe'de bulunmayan fiil/isim, artikel uyuşmazlığı,
çözümlenemeyen kalıp ismi vb. Hata varsa çıkış kodu 1.

Kullanım:  python3 tools/build.py

Önem (14.11; ayrıntı "Önem" bölümünde): her isim / fiil / diğer kayda (ünite öğesine ana kayıttan)
  rang   genel sıklık sırası, listede yoksa null (quellen/rang.txt; OpenSubtitles 2018 FrequencyWords, CC BY-SA 4.0; tools/rang_uret.py üretir)
  onemP  = rang × okuma × seviye   (küçük = önemli)
           okuma: sik 1/3, frek ≥ 5 1/2, frek 2–4 2/3, değilse 1 (resmî / yazı dili kelimeleri altyazıda nadir görünür)
           seviye: A1 1/3, A2 1/2, Goethe B1 0,8, Goethe dışı ders kitabı kelimesi 1; listede olmayan rang = 60 000
  onem   1 önemli (onemP ≤ 3 000) · 2 orta (≤ 8 000) · 3 nadir;  nadir = onem 3
  koru   quellen/aski_koru.txt (üniversite, Bremen / Behörde, sağlık): nadir olsa da askıya alınmaz
  kurs   quellen/kurs_kelimeler.txt (18.11, Tuna'nın kurs listesi): 'YYYY-MM-DD' + kursSira (dosya sırası); koru true
"""
import json, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
PREPS = {"an", "auf", "in", "über", "unter", "vor", "hinter", "neben", "zwischen", "mit", "nach",
         "zu", "von", "bei", "aus", "seit", "für", "um", "gegen", "ohne", "durch"}
errors, warnings = [], []


def lines(path):
    for n, raw in enumerate(open(path, encoding="utf-8"), 1):
        s = raw.strip()
        if s and not s.startswith("#"):
            yield n, s


goethe = json.load(open(P("daten", "goethe_b1.json"), encoding="utf-8"))
# Goethe PDF ayrıştırma artıkları (8.11 inceleme): bozuk harf, yanlış maddeye düşmüş ya da öğenin anlamına uymayan örnek
GOETHE_BSP_FIX = {"Die Rechnung ist Énde des Monats fällig.": "Die Rechnung ist Ende des Monats fällig.",
    # 1.1.2027 (öğe denetimi): ayrıştırma / dizgi hataları
    "Ich suche für meinen Sohn einen Sitz fürs Auto. Erst ist erst drei Jahre alt.": "Ich suche für meinen Sohn einen Sitz fürs Auto. Er ist erst drei Jahre alt.",
    "Mit tut der Magen weh. Ich habe Magenschmerzen.": "Mir tut der Magen weh. Ich habe Magenschmerzen.",
    "3. Gefällt dir der neue Job? – Nur zum Teil.": "Gefällt dir der neue Job? – Nur zum Teil.",
    "IchholenochGeldvomGeldautomaten.": "Ich hole noch Geld vom Geldautomaten.",
    "Ich habe bei einem Ratespiel mitge - macht. Der Hauptgewinn ist ein Auto.": "Ich habe bei einem Ratespiel mitgemacht. Der Hauptgewinn ist ein Auto.",
    "Bitte schreiben Sie Ihren Namen auf den Antwortbogen. Ich esse gern Bohnen.": "Bitte schreiben Sie Ihren Namen auf den Antwortbogen."}
GOETHE_BSP_AUS = {
    "Warst du schon mal an der Nord/Ostsee?",   # "sehen" maddesine düşmüş: cümlede sehen yok
    "Ich stehe meist eher auf als mein Mann.",  # eher = daha erken; öğe "daha çok, daha ziyade"
    # 1.1.2027: örnek başka fiilin / anlamın cümlesi (öğenin sorusu olmasın)
    "Schalten Sie bitte das Licht aus, wenn Sie gehen.",   # ausschalten; öğe schalten = vites değiştirmek
    "Warum hast du den Brief noch nicht ausgedruckt?",     # ausdrucken; öğe drucken
    "Ich habe nicht gemerkt, dass es schon so spät ist. Ich muss gehen.",   # merken = fark etmek; öğe sich merken = aklında tutmak
    "Das Hotel liegt etwa 100 m vom Strand entfernt.",     # entfernt = uzak; öğe entfernen = çıkarmak
}
# 5.12 (denetim: "Januar haben wir _____." ← "Ihr Schreiben vom 3. Januar haben wir erhalten."): PDF ayrıştırması sıra sayısındaki noktada
# ("3. Januar") ya da satır sonunda cümleyi bölmüş; kalan parça (ay adıyla ya da küçük harfle başlayan) örnek cümle değil → atılır
_AY = "Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember"
_BSP_KESIK = re.compile(r"^(?:(?:%s)\b|[a-zäöüß])" % _AY)
_kesik = 0
for _e in goethe:
    if _e.get("bsp"):
        _once = len(_e["bsp"])
        _e["bsp"] = [GOETHE_BSP_FIX.get(b, b) for b in _e["bsp"] if b not in GOETHE_BSP_AUS and not _BSP_KESIK.match(b.strip())]
        _kesik += _once - len(_e["bsp"])
g_verbs = {}
for e in goethe:
    if e["typ"] == "verb":
        g_verbs.setdefault(e["lemma"], e)
g_nouns = [e for e in goethe if e["typ"] == "nomen" and not e.get("regional")]

# ---------------- İsimler ----------------
UML = str.maketrans({"a": "ä", "o": "ö", "u": "ü", "A": "Ä", "O": "Ö", "U": "Ü"})


def umlaut(w):
    m = re.match(r"^(.*?)(au|a|o|u|A|O|U)([^aouAOU]*)$", w)
    if not m:
        return w
    v = "äu" if m.group(2) == "au" else m.group(2).translate(UML)
    return m.group(1) + v + m.group(3)


def plural_form(lemma, pl):
    if not pl or "/" in pl:
        return None
    base, suf = lemma, pl
    if suf.startswith("¨"):
        base, suf = umlaut(base), suf[1:]
    return base if suf == "-" else base + suf.lstrip("-")


WEAK_LIST = {"Mensch", "Pate", "Rabe", "Ehegatte", "Herr", "Nachbar", "Bauer", "Bär", "Held", "Prinz", "Graf", "Kamerad",
             "Soldat", "Automat", "Kandidat", "Pilot", "Architekt", "Präsident", "Student", "Patient",
             "Assistent", "Dozent", "Journalist", "Polizist", "Tourist", "Spezialist", "Praktikant",
             "Elefant", "Migrant", "Fotograf", "Typ", "Kunde", "Kollege", "Junge", "Name", "Experte",
             "Zeuge", "Neffe", "Affe", "Hase", "Löwe", "Gedanke", "Buchstabe", "Friede",
             "Kommilitone", "Psychologe", "Biologe", "Türke", "Franzose", "Grieche", "Russe", "Pole", "Chinese"}
NOT_WEAK = {"See", "Käse", "Staat", "Schmerz", "Professor", "Doktor", "Motor", "Autor", "Direktor",
            "Angehörige", "Angestellte", "Bekannte", "Erwachsene", "Beamte", "Jugendliche", "Kranke",
            "Tote", "Verwandte", "Studierende", "Serviceangestellte"}
ADJ_NOUNS = {"Angehörige", "Angestellte", "Bekannte", "Erwachsene", "Beamte", "Jugendliche", "Kranke",
             "Tote", "Verwandte", "Studierende", "Serviceangestellte"}


def is_weak(art, lemma, pl):
    if art != "der" or lemma in NOT_WEAK:
        return False
    if lemma in WEAK_LIST:
        return True
    # bileşik isimler: Geldautomat, Vorname, Familienname …
    return pl in ("-n", "-en") and any(lemma.endswith(w.lower()) and len(lemma) > len(w) for w in WEAK_LIST)


GEN_NS = ("Name", "Gedanke", "Buchstabe", "Friede", "Glaube", "Wille")
# n almayan eril isimler: n-Deklination alıştırmasında tuzak olarak sorulur
FALLE = {"Lehrer", "Freund", "Arzt", "Chef", "Professor", "Doktor", "Autor", "Direktor", "Sohn", "Onkel",
         "Bruder", "Vater", "Mann", "Kellner", "Partner", "Käse", "See", "Schüler", "Bus", "Hund"}


def genitiv(art, lemma, weak):
    if art == "die":
        return lemma
    if weak:
        if lemma == "Herr":
            return "Herrn"
        if any(lemma.endswith(w.lower()) or lemma == w for w in GEN_NS):
            return lemma + "ns"
        return lemma + ("n" if lemma.endswith("e") or lemma in ("Nachbar", "Bauer") else "en")
    if re.search(r"(s|ß|x|z|sch)$", lemma):
        return lemma + ("ses" if lemma.endswith("us") else "es")
    if re.search(r"[aeiouäöüé]$", lemma):
        return lemma + "s"  # des Sees, des Käses → Käse: -s; des Cafés
    # tek heceli: des Arztes, des Mannes (‑s de olur: des Manns)
    if len(re.findall(r"[aeiouäöü]+", lemma.lower())) == 1:
        return lemma + "es"
    return lemma + "s"


def genitiv_alt(art, lemma, weak, gen):
    if art == "die" or weak or not gen.endswith("es") or re.search(r"(s|ß|x|z|sch)$", lemma):
        return None
    return lemma + "s"


# Goethe'deki bozuk / bölgesel / tekrar eden maddeler (kimlikler sabit kalsın diye silinmez, atlanır)
LEMMA_FIX = {"Hinweise": "Hinweis", "Erdgeschoss/ Ergeschoß": "Erdgeschoss", "Hausfrau/der Hausmann": "Hausfrau",
             "Stück/-stück": "Stück", "Zeug/-zeug": "Zeug", "Zahncreme/-pasta": "Zahncreme",
             "Hähnchen/Hühnchen": "Hähnchen", "Müesli/Müsli": "Müsli", "Soße/Sauce": "Soße", "Ski/Schi": "Ski",
             "Fantasie/Phantasie": "Fantasie", "Rezeption/Reception": "Rezeption"}
LEMMA_ALT = {"Zahncreme": ["Zahnpasta"], "Hähnchen": ["Hühnchen"], "Soße": ["Sauce"], "Ski": ["Schi"],
             "Fantasie": ["Phantasie"], "Erdgeschoss": ["Erdgeschoß"], "Müsli": ["Müesli"],
             "Familienname": ["Nachname"],
             "Änderung": ["Veränderung"]}  # 3.11 log: die Veränderung da "değişiklik"
SKIP = {"Bancomat/Bankomat", "Bankomat-Karte", "Coiffeur", "Fleischhauer", "Gehsteig", "Trottoir",
        "Serviceangestellte", "Portemonnaie/Port-", "Nord-/Ostsee", "Phantasie/Fantasie"}


nomen = []
tr_lines = list(lines(P("quellen", "nomen.txt")))
if len(tr_lines) != len(g_nouns):
    errors.append(f"nomen.txt {len(tr_lines)} satır, Goethe isim sayısı {len(g_nouns)}")
for (n, s), g in zip(tr_lines, g_nouns):
    parts = [x.strip() for x in s.split("|")]
    key, tier, tr = parts[0], int(parts[1]), parts[2]
    if key != f"{g['art']} {g['lemma']}":
        errors.append(f"nomen.txt:{n}: '{key}' ≠ Goethe '{g['art']} {g['lemma']}'")
        continue
    lemma = re.sub(r"\d+\.$", "", g["lemma"]).strip()
    skip = lemma in SKIP or any(x["art"] == g["art"] and x["lemma"] == LEMMA_FIX.get(lemma, lemma) and x["tr"] == tr for x in nomen)
    lemma = LEMMA_FIX.get(lemma, lemma)
    pl = g.get("pl")
    if lemma == "Hinweis":
        pl = "-e"
    # 1.1.2027: Goethe listesinde kısaltılmış dişil madde ("die -in, -nen") yanlış ayrıştırılmış: die Kursleiter → die Kursleiterin;
    # die Jugendliche çoğulu -n (nomen.txt anahtarı Goethe'deki hâliyle kalır)
    if (g["art"], lemma) == ("die", "Kursleiter"):
        lemma = "Kursleiterin"
    if (g["art"], lemma) == ("die", "Jugendliche") and pl == "-nen":
        pl = "-n"
    plural_only = pl is None and "çoğul" in tr
    if skip:
        nomen.append({"id": f"n{len(nomen) + 1:04d}", "art": g["art"], "lemma": lemma, "tr": tr, "skip": True, "tier": tier})
        continue
    nomen.append({
        "id": f"n{len(nomen) + 1:04d}", "art": g["art"], "lemma": lemma, "pl": pl,
        "plf": plural_form(lemma, pl), "tr": tr, "tier": tier,
        "weak": is_weak(g["art"], lemma, pl), "adjN": lemma in ADJ_NOUNS,
        "plOnly": plural_only, "bsp": g["bsp"][:4], "g": g["id"],
    })
# Aynı lemmalı iki maddede nomen.txt Türkçesi Goethe örneklerinin tersine (kimlik ve öğrenilen anlam sabit kalsın diye
# Türkçe değil örnekler yer değiştirir): n0115 banka ↔ n0116 bank (oturak), n0285 dondurma ↔ n0286 buz,
# n0951 bisiklet ↔ n0952 tekerlek, n0926 muayenehane ↔ n0927 uygulama
BSP_TAUSCH = [("n0115", "n0116"), ("n0285", "n0286"), ("n0951", "n0952"), ("n0926", "n0927")]
_nid = {x["id"]: x for x in nomen}
for _a, _b in BSP_TAUSCH:
    if _a in _nid and _b in _nid and _nid[_a]["lemma"] == _nid[_b]["lemma"] and not _nid[_a].get("skip") and not _nid[_b].get("skip"):
        _nid[_a]["bsp"], _nid[_b]["bsp"] = _nid[_b]["bsp"], _nid[_a]["bsp"]
    else:
        errors.append(f"BSP_TAUSCH: {_a} / {_b} aynı lemmalı iki madde değil")
known = {(x["art"], x["lemma"]) for x in nomen}
for n, s in lines(P("quellen", "nomen_extra.txt")):
    parts = [x.strip() for x in s.split("|")]
    m = re.match(r"^(der|die|das) ([^,]+)(?:, (.+))?$", parts[0])
    if not m:
        errors.append(f"nomen_extra.txt:{n}: biçim hatalı: {parts[0]}")
        continue
    art, lemma, pl = m.group(1), m.group(2).strip(), m.group(3)
    if (art, lemma) in known:
        continue
    nomen.append({
        "id": f"x{len(nomen) + 1:04d}", "art": art, "lemma": lemma, "pl": pl,
        "plf": plural_form(lemma, pl), "tr": parts[2], "tier": int(parts[1]),
        "weak": is_weak(art, lemma, pl), "adjN": False, "plOnly": pl is None and "çoğul" in parts[2],
        "bsp": [], "extra": True,
    })
    known.add((art, lemma))

for x in nomen:
    if x.get("skip"):
        continue
    x["gen"] = genitiv(x["art"], x["lemma"], x.get("weak"))
    ga = genitiv_alt(x["art"], x["lemma"], x.get("weak"), x["gen"])
    if ga:
        x["genAlt"] = ga
    if x["lemma"] in LEMMA_ALT:
        x["alt"] = LEMMA_ALT[x["lemma"]]
    if x["art"] == "der" and x["lemma"] in FALLE:
        x["falle"] = True

by_key = {}
for x in nomen:
    if not x.get("skip"):
        by_key.setdefault((x["art"], x["lemma"]), x)
by_plural = {}
for x in nomen:
    if x.get("plf") and not x.get("skip"):
        by_plural.setdefault(x["plf"], x)


# ---------------- Fiiller ----------------
def split_forms(g, override=None):
    if override:
        praes, praet, perf = [x.strip() for x in override.split(",")]
    else:
        praes, praet, perf = g["praes"], g["praet"], g["perf"]
    # sondaki noktalama Goethe PDF artığı ("hat übernommen.")
    strip = lambda s: [t.rstrip(".,;") for t in s.split() if t not in ("sich", "etwas", "es")]
    pr = strip(praes.split("/")[0])
    pt = strip(praet.split("/")[0])
    pf = strip(perf)
    aux = pf[0].split("/")[0]
    p2_teil = " ".join(pf[1:]).split("/")
    p2 = p2_teil[0]
    # kabul edilen ikinci biçim ("sendete/sandte", "hat gesendet/gesandt"): pt3Alt / p2Alt
    pt_alt = [x[0] for x in (strip(y) for y in praet.split("/")[1:]) if x and x[0] != (pt[0] if pt else "")]
    p2_alt = [y.split()[-1] for y in p2_teil[1:] if y.split() and y.split()[-1] != p2]
    return pr, pt, aux, p2, pt_alt, p2_alt


verben = []
anz_map = {}
for n, s in lines(P("quellen", "verben.txt")):
    parts = [x.strip() for x in s.split("|")]
    if len(parts) < 4:
        errors.append(f"verben.txt:{n}: eksik alan")
        continue
    anz, kas, tier, tr = parts[:4]
    override = parts[4] if len(parts) > 4 else None
    refl = ""
    rest = anz
    if rest.startswith("sich(D) "):
        refl, rest = "D", rest[8:]
    elif rest.startswith("sich "):
        refl, rest = "A", rest[5:]
    objs = []
    for tok in kas.split():
        if tok == "-":
            continue
        if "+" in tok:
            p, k = tok.split("+")
            objs.append({"p": p, "k": k})
        else:
            objs.append({"k": tok})
    words = rest.split()
    preps_in = [o["p"] for o in objs if "p" in o]
    while words and words[-1] in PREPS and words[-1] in preps_in:
        words.pop()
    lemma = " ".join(words)
    g = g_verbs.get(lemma)
    if not g and not override:
        errors.append(f"verben.txt:{n}: '{lemma}' Goethe listesinde yok")
        continue
    pr, pt, aux, p2, pt_alt, p2_alt = split_forms(g, override)
    inf = lemma
    finite = pr[0]
    pre, sp = "", ""
    if len(pr) > 1:
        pre = " ".join(pr[1:])
        sp = " " if inf.startswith(pre + " ") else ""
    base = inf[len(pre):].strip() if pre else inf
    if pre and not inf.startswith(pre):
        errors.append(f"verben.txt:{n}: ön ek '{pre}' mastarda yok ({inf})")
    # yardımcı fiil: dönüşlü fiiller hep haben; Goethe'de "hat/ist" olanlarda ikincisi de kabul
    raw_perf = (override.split(",")[-1] if override else g["perf"]).strip()
    aux_alt = None
    m2 = re.match(r"^(hat|ist)/(hat|ist)\s", raw_perf)
    if m2:
        aux_alt = m2.group(2)
    if refl:
        aux, aux_alt = "hat", None
    elif lemma == "ausziehen":  # (evden) taşınıp çıkmak
        aux, aux_alt = "ist", None
    v = {
        "id": f"v{len(verben) + 1:03d}", "anz": anz, "tr": tr, "tier": int(tier),
        "inf": inf, "base": base, "pre": pre, "sp": sp, "p3": finite, "pt3": pt[0] if pt else "",
        "aux": aux, "auxAlt": aux_alt, "p2": p2, "refl": refl, "obj": objs,
        "bsp": (g["bsp"][:4] if g else []), "goethe": (g["head"] if g else ""),
    }
    # ikinci doğru biçim (sich wenden an: wandte / wendete, gewandt / gewendet); uygulama kök sorusunda kabul edebilir
    if pt_alt:
        v["pt3Alt"] = pt_alt
    if p2_alt:
        v["p2Alt"] = p2_alt
    if not re.match(r"^(hat|ist)$", aux):
        errors.append(f"verben.txt:{n}: yardımcı fiil okunamadı: {aux}")
    verben.append(v)
    if anz in anz_map:
        errors.append(f"verben.txt:{n}: '{anz}' iki kez tanımlı")
    anz_map[anz] = v


# Goethe örnekleri fiil başına ortak: her anlam yalnızca kendi edatını içeren örnekleri alır
def has_prep(sent, p):
    w = re.findall(r"[A-Za-zÄÖÜäöüß]+", sent.lower())
    comp = {"da" + p, "dar" + p, "wo" + p, "wor" + p}
    contr = {"an": {"am", "ans"}, "in": {"im", "ins"}, "zu": {"zum", "zur"}, "von": {"vom"}, "bei": {"beim"}}.get(p, set())
    return any(x == p or x in comp or x in contr for x in w)


by_lemma = {}
for v in verben:
    by_lemma.setdefault((v["inf"]), []).append(v)
for group in by_lemma.values():
    all_preps = {o["p"] for v in group for o in v["obj"] if "p" in o}
    for v in group:
        mine = {o["p"] for o in v["obj"] if "p" in o}
        if mine:
            v["bsp"] = [b for b in v["bsp"] if all(has_prep(b, p) for p in mine)]
        elif all_preps:
            v["bsp"] = [b for b in v["bsp"] if not any(has_prep(b, p) for p in all_preps)]

# ---------------- Kalıplar ----------------
def resolve_noun(tok, where):
    t = tok.strip()
    flags = {"bare": False, "poss": False, "adj": False, "indef": False, "plural": False}
    if t.startswith("0 "):
        flags["bare"], t = True, t[2:]
    while t and t[-1] in "~*+":
        flags[{"~": "poss", "*": "adj", "+": "indef"}[t[-1]]] = True
        t = t[:-1]
    if t.endswith("(Pl)"):
        flags["plural"], t = True, t[:-4]
    for suf in "~*+":
        if t.endswith(suf):
            flags[{"~": "poss", "*": "adj", "+": "indef"}[suf]] = True
            t = t[:-1]
    m = re.match(r"^(der|die|das) (.+)$", t)
    if not m:
        errors.append(f"{where}: isim biçimi hatalı: '{tok}'")
        return None
    art, lemma = m.group(1), m.group(2)
    x = None
    if flags["plural"]:
        x = by_plural.get(lemma) or by_key.get((art, lemma))
        if x and x["lemma"] == lemma and not x["plOnly"] and x["plf"] != lemma:
            x = None
    else:
        x = by_key.get((art, lemma))
        if not x:
            other = [k for k in by_key if k[1] == lemma]
            if other:
                errors.append(f"{where}: artikel yanlış: '{art} {lemma}' → Goethe: '{other[0][0]} {lemma}'")
                return None
    if not x:
        errors.append(f"{where}: isim bulunamadı: '{t}'")
        return None
    r = {"id": x["id"]}
    for k, v in flags.items():
        if v:
            r[k] = True
    if x["plOnly"]:
        r["plural"] = True
    if x["adjN"]:
        warnings.append(f"{where}: sıfat-isim ({lemma}) üreticide yanlış çekilebilir")
    return r


personen, adj_sache, adj_person = [], [], []
for n, s in lines(P("quellen", "rahmen.txt")):
    where = f"rahmen.txt:{n}"
    if s.startswith("@personen:"):
        for tok in s.split(":", 1)[1].split(","):
            r = resolve_noun(tok, where)
            if r:
                personen.append(r)
        continue
    if s.startswith("@adjektive_"):
        ziel = adj_sache if s.startswith("@adjektive_sache") else adj_person
        for tok in s.split(":", 1)[1].split(","):
            de, tr = tok.split("=", 1)
            ziel.append({"de": de.strip(), "tr": tr.strip()})
        continue
    anz, _, body = s.partition(":")
    anz = anz.strip()
    v = anz_map.get(anz)
    if not v:
        errors.append(f"{where}: fiil '{anz}' verben.txt içinde yok")
        continue
    body = body.strip()
    if body == "-":
        v.setdefault("rahmen", []).append({"o": []})
        continue
    fr = {"o": []}
    for slot in body.split(";"):
        key, _, vals = slot.partition("=")
        key = key.strip()
        if key == "-":  # nesnesiz kalıp + seçenekler ("- ; T = perf")
            continue
        if key == "T":  # izin verilen zamanlar: praes, perf, modal
            fr["t"] = [x.strip() for x in vals.split(",") if x.strip()]
            continue
        if key == "X":  # kapatılan özellikler: keinW (soru kelimesi yok), keineZeit (zaman ifadesi yok)
            fr["x"] = [x.strip() for x in vals.split(",") if x.strip()]
            continue
        noms = []
        for tok in vals.split(","):
            tok = tok.strip()
            if tok == "P":
                noms.append("P")
            elif tok:
                r = resolve_noun(tok, where)
                if r:
                    noms.append(r)
        if not noms:
            errors.append(f"{where}: boş yuva '{key}'")
            continue
        if key == "T":
            continue
        if key == "S":
            fr["s"] = noms
        elif "+" in key:
            p, k = key.split("+")
            fr["o"].append({"p": p, "k": k, "n": noms})
        elif key in ("A", "D"):
            fr["o"].append({"k": key, "n": noms})
        else:
            errors.append(f"{where}: yuva anlaşılamadı '{key}'")
    # kalıp, fiilin hâl bilgisiyle uyumlu mu?
    for o in v["obj"]:
        if not any(x.get("p") == o.get("p") and x["k"] == o["k"] for x in fr["o"]) and "s" not in fr:
            if o.get("p") or len(v["obj"]) == 1:
                warnings.append(f"{where}: {anz} için {o} yuvası kalıpta yok")
    v.setdefault("rahmen", []).append(fr)

# ---------------- Diğer kelimeler (sıfat, zarf, bağlaç, edat …) ----------------
goethe_andere = set()
goethe_stamm = set()
for e in goethe:
    if e["typ"] == "andere":
        h = re.sub(r"\d+\.?$", "", e["head"].lower().replace("(", "").replace(")", ""))
        for teil in re.split(r",\s*|/", h):
            teil = teil.strip()
            goethe_andere.add(teil)
            goethe_andere.add(re.split(r"\s", teil)[0])
            if teil.endswith("-"):
                goethe_stamm.add(teil[:-1])
woerter = []
w_key = {}
_w_gdisi = set()
KLASSEN = {"adj", "adv", "konj", "präp", "pron", "andere"}
for n, s_ in lines(P("quellen", "woerter.txt")):
    parts = [x.strip() for x in s_.split("|")]
    if len(parts) != 4 or parts[1] not in KLASSEN:
        errors.append(f"woerter.txt:{n}: biçim hatalı: {s_}")
        continue
    de, kl, tier, tr = parts
    w = {"id": f"w{len(woerter) + 1:04d}", "de": de, "kl": kl, "tier": int(tier), "tr": tr}
    if de in w_key:
        errors.append(f"woerter.txt:{n}: '{de}' iki kez")
    w_key[de] = w
    first = re.split(r"[\s…]", de.lower())[0]
    if de.lower() not in goethe_andere and first not in goethe_andere and de.lower() not in ("morgen", "nah") \
            and not any(first.startswith(st) and len(first) - len(st) <= 2 for st in goethe_stamm):
        warnings.append(f"woerter.txt:{n}: '{de}' Goethe listesinde bulunamadı (kontrol et)")
        _w_gdisi.add(w["id"])   # önem: Goethe dışı (ders kitabı / ünite) kelime
    # Goethe örnek cümleleri (aynı başlık)
    for e in goethe:
        if e["typ"] == "andere":
            h = re.sub(r"\d+\.?$", "", e["head"]).strip()
            # "selb-" → selbe, "ander-" → andere (yalnız sıfat eki); "ein-" → einfach / eingespannt değil
            if h.lower() == de.lower() or h.lower().rstrip("-") == de.lower() or (h.endswith("-") and de.lower().startswith(h.lower()[:-1]) and re.fullmatch(r"(e|er|es|en|em)?", de.lower()[len(h) - 1:])):
                if e["bsp"]:
                    w["bsp"] = e["bsp"][:3]
                    break
    woerter.append(w)

# ---------------- Artikel kuralları (sonek → artikel, veriden) ----------------
SUFFIXE = ["ung", "heit", "keit", "schaft", "ion", "tät", "ei", "ik", "enz", "anz", "ur", "ie", "e",
           "chen", "lein", "ment", "um", "nis", "ma", "ling", "ismus", "ig", "or", "ent", "ant", "ist", "er", "ich", "en", "el"]
lern = [x for x in nomen if not x.get("skip") and not x.get("plOnly") and not x.get("adjN")]
stat = {}
# kesin ama listede az örnekli kurallar: 5 örnek şartı yok (‑anz / ‑enz → die: Toleranz, Distanz, Konferenz, Intelligenz; Tanz kısa, kurala girmez)
AZ_ORNEKLI = {"anz", "enz"}
for suf in SUFFIXE:
    hits = [x for x in lern if x["lemma"].lower().endswith(suf) and len(x["lemma"]) > len(suf) + 2]
    if len(hits) < (1 if suf in AZ_ORNEKLI else 5):
        continue
    cnt = {}
    for x in hits:
        cnt[x["art"]] = cnt.get(x["art"], 0) + 1
    art, k = max(cnt.items(), key=lambda kv: kv[1])
    acc = k / len(hits)
    if acc >= 0.75:
        stat[suf] = (art, round(acc * 100), len(hits))
regel_n = 0
for x in lern:
    best = None
    for suf in sorted(stat, key=len, reverse=True):
        if x["lemma"].lower().endswith(suf) and len(x["lemma"]) > len(suf) + 2:
            best = suf
            break
    if best:
        art, pct, cnt = stat[best]
        x["regel"] = [best, art, pct, cnt]
        regel_n += 1

# ---------------- Bileşik isim: artikeli son parça belirler (das Jahr → das Frühjahr) ----------------
# Listedeki 223 bileşiğin %95'i baş isimle aynı artikelde. Uymayanlar çoğunlukla sahte bölme (Ant-wort, Ver-lust):
# yalnız artikeli tutan bileşiğe kural yazılır, yanlış kural öğretilmez. İki artikelli başlar hariç.
ZWEI_ART = {"Teil", "See", "Band", "Leiter", "Messer", "Gehalt", "Steuer", "Tor", "Kiefer", "Moment", "Erbe", "Verdienst"}
_lem = {}
for x in lern:
    _lem.setdefault(x["lemma"], x)
kopf_n = 0
for x in lern:
    lem = x["lemma"]
    for i in range(3, len(lem) - 3):
        tail = lem[i:]
        cand = tail[0].upper() + tail[1:]
        k = _lem.get(cand)
        if k is None or cand == lem or cand in ZWEI_ART:
            continue
        if k["art"] == x["art"]:
            x["kopf"] = [cand, k["art"]]
            kopf_n += 1
        break
print(f"bileşik isim kuralı: {kopf_n} isim")

# ---------------- Paketler ----------------
pakete = []
item_by_key = {}
for x in nomen:
    if not x.get("skip"):
        item_by_key.setdefault(f"{x['art']} {x['lemma']}", x["id"])
for v in verben:
    item_by_key.setdefault(v["anz"], v["id"])
for w in woerter:
    item_by_key.setdefault(w["de"], w["id"])
pk = None
modus = None
for n, raw in enumerate(open(P("quellen", "pakete.txt"), encoding="utf-8"), 1):
    line = raw.rstrip("\n")
    if line.startswith("#") and not line.startswith("## "):
        continue
    if line.startswith("## "):
        parts = [x.strip() for x in line[3:].split("|")]
        pk = {"id": parts[0], "titel": parts[1], "titelTr": parts[2], "items": [], "de": "", "tr": "", "zeile": n}
        pakete.append(pk)
        modus = None
        continue
    if pk is None or not line.strip():
        continue
    if line.startswith("wörter:"):
        for k in [x.strip() for x in line.split(":", 1)[1].split(";") if x.strip()]:
            if k not in item_by_key:
                errors.append(f"pakete.txt:{n}: '{k}' bulunamadı")
            else:
                pk["items"].append(item_by_key[k])
        continue
    if line.strip() in ("de:", "tr:"):
        modus = line.strip()[:-1]
        continue
    if modus:
        pk[modus] = (pk[modus] + " " + line.strip()).strip()
for pk in pakete:
    teile, luecken = [], []
    pos = 0
    for m in re.finditer(r"\[\[([^|\]]+)\|([^\]]+)\]\]", pk["de"]):
        teile.append(pk["de"][pos:m.start()])
        form, key = m.group(1), m.group(2)
        iid = item_by_key.get(key)
        if not iid:
            errors.append(f"pakete.txt {pk['id']}: boşluk anahtarı '{key}' bulunamadı")
        elif iid not in pk["items"]:
            errors.append(f"pakete.txt {pk['id']}: '{key}' wörter listesinde yok")
        teile.append(len(luecken))
        luecken.append({"form": form, "id": iid})
        pos = m.end()
    teile.append(pk["de"][pos:])
    for iid in pk["items"]:
        if not any(l["id"] == iid for l in luecken):
            errors.append(f"pakete.txt {pk['id']}: {iid} metinde boşluk olarak geçmiyor")
    if "[[" in "".join(t for t in teile if isinstance(t, str)):
        errors.append(f"pakete.txt {pk['id']}: kapanmamış [[ ]]")
    if not pk["tr"]:
        errors.append(f"pakete.txt {pk['id']}: Türkçe çeviri yok")
    pk["teile"] = teile
    pk["luecken"] = luecken
    del pk["de"], pk["zeile"]
ids = [p_["id"] for p_ in pakete]
if len(ids) != len(set(ids)):
    errors.append("pakete.txt: paket kimliği tekrar ediyor")

# ---------------- Sıklık (B1 sprinti, sözleşme S4): frek + sik ----------------
# frek = okuma metinlerinde (Klexikon, DW Top-Thema, Goethe B1 Lesen) geçme sayısı, lemma eşlemesiyle:
#   isim: tekil / çoğul / -s / -es / -n (büyük harf, tam biçim); fiil: mastar, Präsens / Präteritum biçimleri, Partizip II, zu-Infinitiv;
#   ayrılan ön ekli fiilin çekimli biçimi yan cümlede (virgüle dek) sonra gelen ön ekle birlikte o fiile sayılır, ön ek yoksa yalın fiile;
#   diğer kelime: sıfat / zamir ekleri (-e -en -er -es -em), çok kelimeli kalıp art arda ("…" ile ayrılanlar aynı cümlede sırayla;
#   sondaki mastar düşer: "zur Verfügung stehen" → "zur Verfügung"). Aynı lemmalı kayıtlar (eş sesli, dönüşlü/dönüşsüz) aynı sayıyı alır.
# sik = seviye 3 (B1) kayıtları içinde en sık SIK_N (frek azalan; eşitlikte metin sayısı, sonra dosya sırası). Gece yeni metin gelince kayar.
SIK_N = 300
_TOK = re.compile(r"[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*|,")
def _korpus():
    docs = []
    for fn in ("lesetexte.json", "lesetexte_dw.json", "goethe_lesen.json"):
        fp = P("quellen", fn)
        if not os.path.exists(fp):
            continue
        for x in json.load(open(fp, encoding="utf-8")):
            t = [x.get("text") or ""] + [a.get("s") or "" for a in (x.get("aufgaben") or []) if isinstance(a, dict)]
            docs.append("\n".join(t))
    return docs
def _vstamm(inf):
    if inf.endswith(("eln", "ern")):
        return inf[:-1]
    return inf[:-2] if inf.endswith("en") else inf[:-1] if inf.endswith("n") else inf
_n_form, _v_dir, _v_sep, _w_form, _w_phr = {}, {}, {}, {}, []
def _ekle(m, f, k):
    if f and " " not in f:
        m.setdefault(f, set()).add(k)
for x in nomen:
    if x.get("skip") or " " in x["lemma"]:
        continue
    l, k = x["lemma"], ("n", x["lemma"])
    fs = {l, l + "s", l + "es", x.get("gen")}
    if x.get("plf"):
        fs |= {x["plf"]} | (set() if re.search(r"[ns]$", x["plf"]) else {x["plf"] + "n"})
    if x.get("weak"):
        fs |= {l + "n", l + "en"}
    if x.get("adjN"):
        fs |= {l + "n", l + "r", l + "s", l + "m"}
    for f in fs:
        _ekle(_n_form, f, k)
for v in verben:
    k, base, pre = ("v", v["inf"]), v["base"], v["pre"]
    st = _vstamm(base)
    fin = {st + "e", st + "st", st + "t", st + "est", st + "et", base, v["p3"], v["pt3"]}
    p3, pt = v["p3"], v["pt3"]
    fin |= {p3[:-1] + "st"} if p3.endswith("t") else {p3 + "st", p3 + "t"}   # fährt → fährst; kann → kannst; weiß → weißt
    if pt:
        fin |= {pt + "st", pt + "t", pt + ("n" if pt.endswith("e") else "en")}
    p2 = v["p2"].split()[-1] if v["p2"] else ""
    if pre:
        for f in fin:
            if f:
                _v_sep.setdefault(f, []).append((k, pre))
        if v["sp"]:   # spazieren gehen: mastar / Partizip iki kelime → ön ek + fiil art arda
            _w_phr.append((k, [[pre.lower(), base]], False))
            if p2:
                _w_phr.append((k, [[pre.lower(), p2]], False))
        else:
            for f in (v["inf"], p2, pre + "zu" + base):
                _ekle(_v_dir, f, k)
    else:
        for f in fin | {v["inf"], p2}:
            _ekle(_v_dir, f, k)
ADJ_EK = ("", "e", "en", "er", "es", "em")
for w in woerter:
    de, k = w["de"], ("w", w["de"])
    if "…" in de:
        _w_phr.append((k, [p.lower().split() for p in de.split("…") if p.strip()], True))
        continue
    t = de.split()
    if len(t) > 1:
        if w["kl"] == "andere" and re.fullmatch(r"[a-zäöüß]+n", t[-1]):
            t = t[:-1]   # sondaki mastar çekimli olur: kalıbın geri kalanı
        _w_phr.append((k, [[x.lower() for x in t]], False))
        continue
    fs = {de}
    if w["kl"] in ("adj", "pron"):
        kok = de[:-1] if de.endswith("e") else de
        fs |= {kok + e for e in ADJ_EK if e}
        if re.search(r"[^aeiouäöü](el|er)$", de):   # dunkel → dunkle, teuer → teure
            fs |= {de[:-2] + de[-1] + e for e in ADJ_EK if e}
    for f in fs:
        _ekle(_w_form, f.lower(), k)
_dc, _vocc = {}, {}   # anahtar → {metin: sayı}; fiil lemması → [(metin, cümlenin küçük harfli kelimeleri)]
def _say(k, di, low=None):
    if k[0] == "v":
        _vocc.setdefault(k, []).append((di, low))
        return
    d = _dc.setdefault(k, {})
    d[di] = d.get(di, 0) + 1
for di, doc in enumerate(_korpus()):
    for satz in re.split(r"[.!?;:\n„“”\"()–]+", doc):
        tk = _TOK.findall(satz)
        if not tk:
            continue
        kel = [x for x in tk if x != ","]
        low = [x.lower() for x in kel]
        ls = set(low)
        for i, tok in enumerate(tk):
            if tok == ",":
                continue
            for k in _n_form.get(tok, ()):
                _say(k, di)
            alt = {tok, tok.lower()} if i == 0 or tk[i - 1] == "," else {tok}
            for a in alt:   # diğer kelimeler hep küçük harf: cümle ortasında büyük harfli biçim isimdir (das Gute)
                for k in (_w_form.get(a, ()) if a == a.lower() else ()):
                    _say(k, di)
            # fiil: önce ayrılan ön ek (aynı yan cümlede sonra gelen), yoksa yalın biçim
            bulundu = False
            for a in alt:
                adaylar = []
                for k, pre in _v_sep.get(a, ()):
                    for j in range(i + 1, len(tk)):
                        if tk[j] == ",":
                            break
                        if tk[j] == pre:
                            adaylar.append((j, k))
                if adaylar:
                    son = max(j for j, _ in adaylar)
                    for k in {k for j, k in adaylar if j == son}:
                        _say(k, di, ls)
                    bulundu = True
                    break
            if not bulundu:
                for k in set().union(*[_v_dir.get(a, set()) for a in alt]):
                    _say(k, di, ls)
        for k, parcalar, sirali in _w_phr:
            bas = 0
            for p_ in parcalar:
                yer = next((i for i in range(bas, len(low) - len(p_) + 1) if low[i:i + len(p_)] == p_), -1)
                if yer < 0:
                    break
                bas = yer + len(p_)
            else:
                _say(k, di, ls)
_kayitlar = [(("n", x["lemma"]), x) for x in nomen if not x.get("skip")] + [(("v", v["inf"]), v) for v in verben] + [(("w", w["de"]), w) for w in woerter]
# edatlı / dönüşlü fiil anlamı (kommen auf, sich bewegen): yalnız edatı (am, zum, darauf, worüber …) ya da dönüşlü zamiri aynı cümlede olan geçişler;
# yoksa "kommen auf" yalın "kommen"in sayısını alırdı
_KAYN = {"an": ["am", "ans"], "in": ["im", "ins"], "zu": ["zum", "zur"], "von": ["vom"], "bei": ["beim"], "auf": ["aufs"], "für": ["fürs"],
         "um": ["ums"], "über": ["übers"], "vor": ["vors"], "durch": ["durchs"], "unter": ["unters"]}
def _edat_bicim(p):
    return {p, *_KAYN.get(p, []), ("dar" if p[0] in "aeiouäöü" else "da") + p, ("wor" if p[0] in "aeiouäöü" else "wo") + p}
_REFL = {"sich", "mich", "dich", "uns", "euch", "mir", "dir"}
for k, x in _kayitlar:
    if k[0] == "v":
        ed = [_edat_bicim(o["p"]) for o in x["obj"] if o.get("p")]
        d = {}
        for di, ls in _vocc.get(k, ()):
            if (not x["refl"] or ls & _REFL) and all(ls & e for e in ed):
                d[di] = d.get(di, 0) + 1
        _dc[("r", x["id"])] = d
        k = ("r", x["id"])
    x["frek"] = sum(_dc.get(k, {}).values())
    x["_skor"] = sum(min(c, 3) for c in _dc.get(k, {}).values())   # tek metinde çok geçen (Klexikon "Dialekt") sıralamayı ezmesin
    x["_df"] = len(_dc.get(k, {}))
# eş sesli kayıtlar (das Wort "söz" / "kelime", das Rad, das Teil …) sayıyı paylaşır: sayının sahibi en düşük seviyeli kayıt sayılır;
# daha düşük seviyede eşi olan B1 kaydı ve aynı sayıyı paylaşan ikinci B1 kaydı (der/die Kranke) "sik" olmaz (27.10 denetim)
_min_tier = {}
for k, x in _kayitlar:
    _min_tier[k] = min(_min_tier.get(k, 9), x["tier"])
_b1 = [(i, x) for i, (k, x) in enumerate(_kayitlar) if x["tier"] == 3 and x["frek"] > 0 and _min_tier.get(k, 3) >= 3]
_sik_k = set()
for i, x in sorted(_b1, key=lambda e: (-e[1]["_skor"], -e[1]["_df"], -e[1]["frek"], e[0])):
    k = _kayitlar[i][0]
    if k in _sik_k: continue
    _sik_k.add(k); x["sik"] = True
    if len(_sik_k) >= SIK_N: break
for _, x in _kayitlar:
    del x["_skor"], x["_df"]
print(f"sıklık: {len(_korpus())} metin, seviye 3'te frek > 0: {len(_b1)}, sik: {sum(1 for _, x in _kayitlar if x.get('sik'))} "
      f"(en düşük frek {min((x['frek'] for _, x in _kayitlar if x.get('sik')), default=0)})")

# Anlam alanı (karışma kapısı, js/kern.js karismaOk): ünite kelimesinin @gruppe'u ana kayda "alan" olarak ("u4:Ehrenamt und Hilfe").
# Ana kayıt eşlemesi uygulamadaki uMainId ile aynı (isim: artikel + lemma, fiil: anz ya da sich'siz mastar, diğer: kelime; ilk eşleşen).
_n_lab = {}
for x in nomen:
    if not x.get("skip"):
        _n_lab.setdefault(("die " if x.get("plOnly") else x["art"] + " ") + x["lemma"], x)
def _ana_kayit(typ, de):
    if typ == "n":
        return _n_lab.get(de)
    if typ == "v":
        yal, sich = re.sub(r"^sich ", "", de), de.startswith("sich ")
        return next((v for v in verben if v["anz"] == de or (v["inf"] == yal and v["refl"] == ("A" if sich else v["refl"]))), None)
    return w_key.get(de)
for nr in range(1, 13):
    fp = P("quellen", f"unite{nr}.txt")
    if not os.path.exists(fp):
        continue
    gr = ""
    for line in open(fp, encoding="utf-8"):
        line = line.strip()
        if line.startswith("@gruppe "):
            gr = line[8:].strip()
            continue
        if not line or line.startswith(("#", "@")):
            continue
        p_ = [y.strip() for y in line.split("|")]
        if len(p_) != 7 or not gr:
            continue
        ana = _ana_kayit(p_[0], p_[1])
        if ana is not None and "alan" not in ana:
            ana["alan"] = f"u{nr}:{gr}"

# ---------------- Önem (14.11; D1 / D2): rang + onemP + onem + nadir + koru ----------------
# Tuna: "sikko kelimeleri ezberliyorum, önce önemli kelimeler". Kayıt alanları (isim / fiil / diğer; ünite öğesi ana kaydından):
#   rang   genel sıklık sırası (küçük = sık; OpenSubtitles 2018 FrequencyWords, quellen/rang.txt, tools/rang_uret.py).
#          Listede yoksa (> 50 000) null ve hesapta RANG_YOK; öğe rang.txt'te hiç yoksa (betik sonra eklenen öğe için çalışmadı) RANG_NOTR.
#   onemP  birleşik önem puanı = "etkin sıra" (küçük = önemli; sıralama için):
#              onemP = taban × okuma × seviye
#          taban  = rang (yoksa RANG_YOK = 60 000; bilinmiyorsa RANG_NOTR = 8 000 → sınırda, nadir değil)
#          okuma  = okuma derlemi (DW + Klexikon + Goethe Lesen; frek / sik): sik → 1/3, frek ≥ 5 → 1/2, frek 2–4 → 2/3, değilse 1
#                   (altyazı listesi konuşma dili: Gesellschaft, Entwicklung, Umwelt, unterschiedlich gibi resmî / yazı dili
#                   kelimeleri orada nadir görünür; okuma derleminde sık geçmeleri onları öne çeker)
#          seviye = Goethe seviyesi: A1 (tier 1) → 1/3, A2 (tier 2) → 1/2, Goethe B1 listesi (tier 3, seçilmiş sınav kelimesi) → 0,8,
#                   Goethe dışı B1 ders kitabı kelimesi (nomen_extra / woerter'de Goethe'de bulunmayan / verben'de Goethe başlığı olmayan,
#                   ana kaydı olmayan ünite kelimesi) → 1 (yalnız genel sıklığına göre)
#   onem   1 = önemli (onemP ≤ 3 000) · 2 = orta (≤ 8 000) · 3 = nadir (> 8 000)
#   nadir  onem == 3 (D1: nadir yeni sıraya girmez, aktif ünite hariç; D2: kendiliğinden askıya alma adayı)
#   koru   quellen/aski_koru.txt'teki öğe (Tuna'nın günlük hayatı: üniversite, Bremen / Behörde, sağlık): nadir olsa da askıya alınmaz
#          (nadir alanı yine doğruyu söyler; askı ve yeni sıra kararında "nadir && !koru" kullanılır)
ONEM_SINIR = (3000, 8000)
RANG_YOK, RANG_NOTR = 60000, 8000
_rang = {}
_rp = P("quellen", "rang.txt")
if os.path.exists(_rp):
    for n, s in lines(_rp):
        p_ = [y.strip() for y in s.split("|")]
        if len(p_) != 3 or not (p_[2] == "-" or p_[2].isdigit()):
            errors.append(f"rang.txt:{n}: 'öğe_id | lemma | rang' olmalı")
            continue
        _rang[p_[0]] = (p_[1], None if p_[2] == "-" else int(p_[2]))
else:
    warnings.append("quellen/rang.txt yok: önem yalnız okuma derlemi + seviyeden (tools/rang_uret.py)")


def _onem_yaz(x, gdisi=False, etiket=None):
    r = _rang.get(x["id"])
    if r and etiket is not None and r[0] != etiket:
        warnings.append(f"rang.txt: {x['id']} '{r[0]}' ≠ kayıt '{etiket}' (tools/rang_uret.py yeniden çalıştır)")
        r = None
    x["rang"] = r[1] if r else None   # null: listede yok (> 50 000) ya da rang.txt'te yok
    taban = RANG_NOTR if r is None else (r[1] or RANG_YOK)
    f = x.get("frek", 0)
    okuma = 1 / 3 if x.get("sik") else 1 / 2 if f >= 5 else 2 / 3 if f >= 2 else 1
    t = x.get("tier", 3)
    seviye = 1 / 3 if t == 1 else 1 / 2 if t == 2 else 1 if gdisi else 0.8
    x["onemP"] = round(taban * okuma * seviye)
    x["onem"] = 1 if x["onemP"] <= ONEM_SINIR[0] else 2 if x["onemP"] <= ONEM_SINIR[1] else 3
    x["nadir"] = x["onem"] == 3
    x["koru"] = False   # aski_koru.txt aşağıda true yapar


for x in nomen:
    if not x.get("skip"):
        _onem_yaz(x, bool(x.get("extra")) and x["tier"] == 3, f'{x["art"]} {x["lemma"]}')
for v in verben:
    _onem_yaz(v, not v["goethe"] and v["tier"] == 3, v["anz"])
for w in woerter:
    _onem_yaz(w, w["id"] in _w_gdisi and w["tier"] == 3, w["de"])
# korunan öğeler (askıya alınmaz): öğe_id | kelime | neden
_koru_id = {}
_kp = P("quellen", "aski_koru.txt")
_id_kayit = {x["id"]: x for x in nomen if not x.get("skip")} | {v["id"]: v for v in verben} | {w["id"]: w for w in woerter}
if os.path.exists(_kp):
    for n, s in lines(_kp):
        p_ = [y.strip() for y in s.split("|")]
        if len(p_) != 3 or not all(p_):
            errors.append(f"aski_koru.txt:{n}: 'öğe_id | kelime | neden' olmalı")
            continue
        x = _id_kayit.get(p_[0])
        ad = x and (x.get("anz") or x.get("de") or f'{x["art"]} {x["lemma"]}')
        if not x or ad != p_[1]:
            errors.append(f"aski_koru.txt:{n}: {p_[0]} '{p_[1]}' ≠ kayıt '{ad}'")
            continue
        x["koru"] = True
        _koru_id[p_[0]] = p_[1]
# Tuna'nın kurs listesi (18.11; quellen/kurs_kelimeler.txt): tarih | öğe_id | kelime | not
#   kurs     listeyi verdiği gün ('YYYY-MM-DD'); kursSira dosya sırası (Kern: yeni sıranın en başı, kendi içinde bu sırayla)
#   koru     true (kendi isteği: askıya alınmaz)
_kurs_n = 0
_kup = P("quellen", "kurs_kelimeler.txt")
if os.path.exists(_kup):
    for n, s in lines(_kup):
        p_ = [y.strip() for y in s.split("|")]
        if len(p_) != 4 or not all(p_[:3]) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", p_[0]):
            errors.append(f"kurs_kelimeler.txt:{n}: 'YYYY-MM-DD | öğe_id | kelime | not' olmalı")
            continue
        x = _id_kayit.get(p_[1])
        ad = x and (x.get("anz") or x.get("de") or f'{x["art"]} {x["lemma"]}')
        if not x or ad != p_[2]:
            errors.append(f"kurs_kelimeler.txt:{n}: {p_[1]} '{p_[2]}' ≠ kayıt '{ad}'")
            continue
        if x.get("kurs"):
            errors.append(f"kurs_kelimeler.txt:{n}: {p_[1]} iki kez (ilki {x['kurs']})")
            continue
        _kurs_n += 1
        x["kurs"], x["kursSira"], x["koru"] = p_[0], _kurs_n, True
_say_onem = {k: sum(1 for x in _id_kayit.values() if x["onem"] == k) for k in (1, 2, 3)}
print(f"önem: önemli {_say_onem[1]}, orta {_say_onem[2]}, nadir {_say_onem[3]} (rang {sum(1 for x in _id_kayit.values() if x['rang'] is not None)}), "
      f"korunan {len(_koru_id)} (nadir {sum(1 for i in _koru_id if _id_kayit[i]['nadir'])}), kurs listesi {_kurs_n}")

# ---------------- Çıktı ----------------
for x in nomen:
    x.pop("g", None)


def dump(name, var, data):
    with open(P("daten", name), "w", encoding="utf-8") as f:
        f.write(f"// OTOMATİK ÜRETİLDİ: tools/build.py — elle düzenleme; quellen/ dosyalarını düzenle.\n")
        f.write(f"window.{var} = ")
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")


# PDF satır kırılmasında yarım kalan Goethe örnekleri ("Herr Huber ist bis zum") gösterilmesin
def tam_satz(b):
    return bool(re.search(r"[.!?…“”\"]$", re.sub(r"(\s*\([^)]*\))+$", "", b.strip())))
def kelime_var(x, b):
    w = (x.get("lemma") or re.split(r"[\s…]", x.get("de") or "")[0] or "").lower()
    return not w or w[:max(3, len(w) - 2)] in b.lower()
for x in verben + nomen + woerter:
    if x.get("bsp"):
        x["bsp"] = [b for b in x["bsp"] if tam_satz(b) and ("inf" in x or kelime_var(x, b))]
dump("verben.js", "VERBEN", verben)
person_ids = {p["id"] for p in personen}
for v in verben:
    for fr in v.get("rahmen", []):
        for sl in fr["o"]:
            for x in sl["n"]:
                if x != "P" and x["id"] in person_ids:
                    x["person"] = True
dump("nomen.js", "NOMEN", {"liste": nomen, "personen": personen, "adjSache": adj_sache, "adjPerson": adj_person})
dump("woerter.js", "WOERTER", woerter)
dump("pakete.js", "PAKETE", pakete)

# Almanca alanında " || " ile ayrılmış alternatifler: ilki asıl çeviri (de, glossen anahtarı), diğerleri kabul edilen çeviriler (alts)
def satz_kayit(de_alani, tr, yer):
    de, *alts = [x.strip() for x in de_alani.split("\x00")]
    for a in alts:
        if not a:
            errors.append(f"{yer}: boş alternatif")
        elif a == de:
            errors.append(f"{yer}: alternatif asıl cümleyle aynı: {a}")
    alts = [a for i, a in enumerate(alts) if a and a != de and a not in alts[:i]]
    return {"de": de, "tr": tr, "alts": alts} if alts else {"de": de, "tr": tr}

def satz_parca(line):
    return [x.strip() for x in line.replace(" || ", "\x00").split("|")]

# Çeviri cümleleri: fiil kimliği | Almanca | Türkçe  (Goethe örnekleri, elle çevrildi)
saetze = {}
vid_set = {v["id"] for v in verben}
sp = P("quellen", "saetze.txt")
if os.path.exists(sp):
    for i, line in enumerate(open(sp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = satz_parca(line)
        if len(parts) != 3 or not all(parts):
            errors.append(f"saetze.txt:{i}: biçim 'fiil | Almanca | Türkçe' olmalı")
            continue
        vid, de, tr = parts
        if vid not in vid_set:
            errors.append(f"saetze.txt:{i}: bilinmeyen fiil {vid}")
            continue
        saetze.setdefault(vid, []).append(satz_kayit(de, tr, f"saetze.txt:{i}"))
dump("saetze.js", "SAETZE", saetze)

# Dönüşlü fiil cümleleri (aynı biçim)
saetze_refl = {}
rp = P("quellen", "saetze_refl.txt")
if os.path.exists(rp):
    for i, line in enumerate(open(rp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = satz_parca(line)
        if len(parts) != 3 or not all(parts) or parts[0] not in vid_set:
            errors.append(f"saetze_refl.txt:{i}: biçim ya da fiil hatalı")
            continue
        saetze_refl.setdefault(parts[0], []).append(satz_kayit(parts[1], parts[2], f"saetze_refl.txt:{i}"))
dump("saetze_refl.js", "SAETZE_REFL", saetze_refl)

# Kelime cümleleri: öğe | hedef kelime | Almanca | Türkçe (isim ve diğer kelimeler; Goethe örnekleri)
nsaetze = {}
np_ = P("quellen", "wort_saetze.txt")
w_ids = {n["id"] for n in nomen} | {w["id"] for w in woerter}
if os.path.exists(np_):
    for i, line in enumerate(open(np_, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = satz_parca(line)
        if len(parts) != 4 or not all(parts) or parts[0] not in w_ids:
            errors.append(f"wort_saetze.txt:{i}: biçim ya da öğe hatalı")
            continue
        nsaetze.setdefault(parts[0], []).append(satz_kayit(parts[2], parts[3], f"wort_saetze.txt:{i}"))
dump("nsaetze.js", "NSAETZE", nsaetze)

# Cümle sözlüğü: Almanca cümle | "die Regierung = hükümet; …" (tam cümle sorusunda bilinmeyen kelimelere yardım)
glossen = {}
gp = P("quellen", "glossen.txt")
_gsatir = []  # (satır no, cümle, gloss): kayma denetimi için dosya sırasıyla
if os.path.exists(gp):
    for _gn, line in enumerate(open(gp, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#") or "|" not in line:
            continue
        de, g = line.rsplit("|", 1)
        de, g = de.split(" || ")[0].strip(), g.strip()
        _gsatir.append((_gn, de, g))
        if g and g != "-":
            glossen[de] = g
dump("glossen.js", "GLOSSEN", glossen)


# Gloss kayması denetimi (8.11: glossen.txt 841–942 bir satır kaymıştı, tam cümle "Yardım" çipleri başka cümlenindi).
# Uyarı: glossun hiçbir kelimesi kendi cümlesinde yok AMA komşu cümlede var VE komşunun glossu bu cümleye uyuyor.
# Kaba eşleme (umlautsuz kök, ayrılan ön ek); çekim / ablaut yüzünden tek tük yanlış alarm olabilir.
def _g_norm(s):
    return re.findall(r"[a-z]+", s.lower().replace("ä", "a").replace("ö", "o").replace("ü", "u").replace("ß", "ss"))
_G_FUNK = set("der die das den dem des ein eine einen einem einer eines sich mit auf von für fur über uber an um zu in aus bei nach vor unter jemandem jemanden etwas etw jdm jdn es sein haben werden nicht".split())
_G_SEP = ["zuruck", "zusammen", "wieder", "weiter", "kennen", "fest", "fern", "frei", "hin", "her", "los", "weg",
          "ab", "an", "auf", "aus", "bei", "ein", "mit", "nach", "vor", "zu", "um", "dar", "durch", "teil", "bereit"]
def _g_keys(g):
    out = []
    for part in g.split(";"):
        k = re.sub(r",.*$", "", re.sub(r"\(.*?\)", "", part.split("=")[0]))
        ws = [w for w in _g_norm(k) if len(w) >= 3 and w not in _G_FUNK]
        if ws:
            out.append(ws)
    return out
def _g_var(ws, satz):
    T = _g_norm(satz)
    for w in ws:
        st = w[:max(3, len(w) - 3)]
        if any(st in t for t in T):
            return True
        for p in _G_SEP:
            if w.startswith(p) and len(w) - len(p) >= 3:
                r = w[len(p):]
                if any(r[:max(2, len(r) - 3)] in t for t in T) and any(t.startswith(p) for t in T):
                    return True
    return False
def _g_uyar(i):
    return bool(_gsatir[i][2]) and _gsatir[i][2] != "-"
for _i, (_gn, _de, _g) in enumerate(_gsatir):
    if not _g_uyar(_i):
        continue
    _ks = _g_keys(_g)
    if not _ks or any(_g_var(k, _de) for k in _ks):
        continue
    # aşağı kaymada glossun sahibi bir önceki cümle, bu cümlenin glossu bir sonraki satırda (yukarı kaymada tersi)
    for _j, _k in ((_i - 1, _i + 1), (_i + 1, _i - 1)):
        if not (0 <= _j < len(_gsatir)) or not any(_g_var(k, _gsatir[_j][1]) for k in _ks):
            continue
        if not (0 <= _k < len(_gsatir)) or not _g_uyar(_k) or any(_g_var(k, _de) for k in _g_keys(_gsatir[_k][2])):
            warnings.append(f"glossen.txt:{_gn}: gloss kaymış olabilir ('{_g[:40]}' bu cümlede yok, {_gsatir[_j][0]}. satırın cümlesinde var)")
            break

# Okuma soruları: "## p01" + "ifade | r/f"
lesen, cur = {}, None
lp = P("quellen", "lesen.txt")
if os.path.exists(lp):
    for i, line in enumerate(open(lp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or (line.startswith("#") and not line.startswith("##")):
            continue
        if line.startswith("##"):
            cur = line[2:].strip()
            if cur not in {p["id"] for p in pakete}:
                errors.append(f"lesen.txt:{i}: bilinmeyen paket {cur}")
            lesen[cur] = []
            continue
        satz, rf = [x.strip() for x in line.rsplit("|", 1)]
        if rf not in ("r", "f") or cur is None:
            errors.append(f"lesen.txt:{i}: 'ifade | r/f' olmalı")
            continue
        lesen[cur].append({"s": satz, "r": rf == "r"})
dump("lesen.js", "LESEN", lesen)
# Okuma metinleri: Klexikon, tools ile çekildi
lt = P("quellen", "lesetexte.json")
dump("lesetexte.js", "LESETEXTE", json.load(open(lt, encoding="utf-8")) if os.path.exists(lt) else [])
# DW Top-Thema: tools/dw_topthema.py
lt2 = P("quellen", "lesetexte_dw.json")
dw = json.load(open(lt2, encoding="utf-8")) if os.path.exists(lt2) else []
for x in dw:
    ps = x["text"].split("\n")
    if ps and ps[0].strip() == x["titel"].strip():
        x["text"] = "\n".join(ps[1:])
dump("lesetexte_dw.js", "LESETEXTE_DW", dw)
# Ünite (kitaptaki konu): quellen/unite1*.txt → daten/unite.js
def unite_lesen(nr):
    f = P("quellen", f"unite{nr}.txt")
    if not os.path.exists(f): return None
    U = {"id": f"u{nr}", "titel": "", "items": [], "texte": [], "aufgaben": []}
    gruppe = ""
    for line in open(f, encoding="utf-8"):
        line = line.rstrip("\n")
        if not line.strip() or line.startswith("#"): continue
        if line.startswith("@titel "): U["titel"] = line[7:].strip(); continue
        if line.strip() == "@geschlossen": U["geschlossen"] = True; continue
        if line.startswith("@bis "): U["bis"] = line[5:].strip(); continue  # bu gün bitince kendiliğinden kapanır
        if line.strip() == "@inaktiv": U["inaktiv"] = True; continue
        if line.startswith("@kapitel "): U["kapitel"] = line[9:].strip(); continue  # Netzwerk neu Kapitel no (gramer konuları eşleşir)  # Tuna Ayarlar'dan açana kadar kapalı (kitapta henüz gelmemiş Kapitel)
        if line.startswith("@gruppe "): gruppe = line[8:].strip(); continue
        p = [x.strip() for x in line.split("|")]
        if len(p) != 7: errors.append(f"unite{nr}: {line}"); continue
        typ, de, ex, tr, bsp, lk, bsptr = p
        if lk and lk not in bsp: errors.append(f"unite{nr}: boşluk '{lk}' cümlede yok: {bsp}")
        it = {"id": f"u{nr}-{len(U['items'])+1:03d}", "typ": typ, "de": de, "ex": ex, "tr": tr, "bsp": bsp, "lk": lk, "bspTr": bsptr, "gruppe": gruppe}
        if typ == "n":
            it["art"], it["lemma"] = de.split(" ", 1)
        m = re.search(r"([\wäöüß]+(?: [\wäöüß]+)?, [\wäöüß]+(?: [\wäöüß]+)?, (?:hat|ist) [\wäöüß]+)", ex)
        if typ == "v" and m: it["formen"] = m.group(1)
        ana = _ana_kayit(typ, de)   # önem: ana kayıttan; ana kaydı yoksa Goethe dışı ders kitabı kelimesi
        if ana is not None:
            it.update({k: ana[k] for k in ("rang", "onemP", "onem", "nadir", "koru")})
        else:
            _onem_yaz(it, True, de)
        U["items"].append(it)
    ft = P("quellen", f"unite{nr}_texte.txt")
    if os.path.exists(ft):
        cur = None
        for line in open(ft, encoding="utf-8"):
            line = line.rstrip("\n")
            if line.startswith("#") and not line.startswith("## "): continue
            if line.startswith("## "): cur = {"titel": line[3:].strip(), "tr": None, "teile": []}; U["texte"].append(cur); continue
            if cur is None or not line.strip(): continue
            if cur["tr"] is None: cur["tr"] = line.strip(); continue
            for i, part in enumerate(re.split(r"\[([^\]]+)\]", line)):
                if i % 2: cur["teile"].append({"f": part})
                elif part: cur["teile"].append(part)
    fa = P("quellen", f"unite{nr}_aufgaben.txt")
    if os.path.exists(fa):
        for line in open(fa, encoding="utf-8"):
            if not line.strip() or line.startswith("#"): continue
            t, de, tr, w = [x.strip() for x in line.split("|")]
            U["aufgaben"].append({"id": f"u{nr}-a{len(U['aufgaben'])+1}", "titel": t, "de": de, "tr": tr, "woerter": [x.strip() for x in w.split(";")]})
    return U
_un = [u for u in [unite_lesen(n) for n in range(1, 13)] if u]  # quellen/unite1..12.txt (varsa)
dump("unite.js", "UNITE", _un)
print(f"ünite: {sum(len(u['items']) for u in _un)} kelime, {sum(len(u['texte']) for u in _un)} metin")
# Goethe Zertifikat B1 Übungssatz, Lesen Teil 1–5: orijinal sorular + çözümler
gl = P("quellen", "goethe_lesen.json")
dump("goethe_lesen.js", "GOETHE_LESEN", json.load(open(gl, encoding="utf-8")) if os.path.exists(gl) else [])

# Kalıplar: yazma (tür / konu) ve fiil kalıpları
redemittel, kaliplar = {}, {}
for fn, ziel, gecerli in (("redemittel.txt", redemittel, None), ("kaliplar.txt", kaliplar, vid_set)):
    fp = P("quellen", fn)
    if not os.path.exists(fp):
        continue
    for i, line in enumerate(open(fp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        # 1.1.2027: kaliplar.txt'te de Almanca alanı " || " ile kabul edilen alternatifler alabilir (saetze.txt gibi; ilki asıl → "alts")
        parts = satz_parca(line) if fn == "kaliplar.txt" else [x.strip() for x in line.split("|")]
        if len(parts) != 3 or not all(parts) or (gecerli is not None and parts[0] not in gecerli):
            errors.append(f"{fn}:{i}: 'anahtar | Almanca | Türkçe' olmalı")
            continue
        ziel.setdefault(parts[0], []).append(satz_kayit(parts[1], parts[2], f"{fn}:{i}") if fn == "kaliplar.txt" else {"de": parts[1], "tr": parts[2]})
# Kalıp cümleleri fiilin cümle havuzunda (6.11): KALIPLAR.satz = { fiil: [KALIPLAR.fiil[fiil] içindeki sıra, …] }.
# Yalnız tam cümle ([.!?] ile biter, 4–22 kelime) ve saetze.txt'te aynısı olmayan; uygulama (satzPool) fiili G.luecke ile ayrıca arar.
def cumle_mi(de, en_az=4):
    return bool(re.search(r"[.!?]$", de.strip())) and en_az <= len(de.split()) <= 22
kalip_satz = {}
for vid, l in kaliplar.items():
    var = {x["de"] for x in saetze.get(vid, [])}
    ix = [i for i, x in enumerate(l) if cumle_mi(x["de"]) and x["de"] not in var]
    if ix:
        kalip_satz[vid] = ix
dump("kaliplar.js", "KALIPLAR", {"yazma": redemittel, "fiil": kaliplar, "satz": kalip_satz})
print(f"kalıp cümlesi fiil havuzunda: {sum(len(x) for x in kalip_satz.values())} ({len(kalip_satz)} fiil)")

# Çapraz cümle dizini (6.11): kendi cümlesi az (< CAPRAZ_ESIK) isim / diğer kelime için başka öğelerin Türkçeli cümleleri,
# kelime orada açıkça geçiyorsa (isim: tekil / çoğul / -n -en -s -es -e eki; diğer: tek kelime, küçük harfle, sıfat eki).
# daten/capraz.js: CAPRAZ = { öğe: [[kaynak, anahtar, sıra], …] }; kaynak s = SAETZE, r = SAETZE_REFL, n = NSAETZE, k = KALIPLAR.fiil.
# Uygulama (satzPool) her cümleyi wortLuecke ile yeniden sınar; dizin yalnız aday listesi.
CAPRAZ_ESIK, CAPRAZ_EN_COK = 5, 6
_kaynak = []   # (kaynak, anahtar, sıra, de)
for src, d in (("n", nsaetze), ("s", saetze), ("r", saetze_refl)):
    for key, l in d.items():
        for i, x in enumerate(l):
            if cumle_mi(x["de"]):
                _kaynak.append((src, key, i, x["de"]))
for vid, ix in kalip_satz.items():
    for i in ix:
        _kaynak.append(("k", vid, i, kaliplar[vid][i]["de"]))
_temiz = lambda t: re.sub(r"^[„“\"(‚]+|[.,!?;:“\"”)…’‘]+$", "", t)
_tok_idx = {}   # temiz kelime (büyük harf korunur) → {(kaynak sırası, kelimenin yeri)}
for j, (src, key, i, de) in enumerate(_kaynak):
    for pos, t in enumerate(de.split()):
        c = _temiz(t)
        if c:
            _tok_idx.setdefault(c, set()).add((j, pos))
def _capraz_sec(oid, adaylar):
    secili = sorted((j for j in adaylar if not (_kaynak[j][0] == "n" and _kaynak[j][1] == oid)),
                    key=lambda j: ("nsrk".index(_kaynak[j][0]), len(_kaynak[j][3].split()), j))
    if secili:
        capraz[oid] = [list(_kaynak[j][:3]) for j in secili[:CAPRAZ_EN_COK]]
capraz = {}
for n in nomen:
    if n.get("skip") or " " in n["lemma"] or len(n["lemma"]) < 3 or len(nsaetze.get(n["id"], [])) >= CAPRAZ_ESIK:
        continue
    l, pl = n["lemma"], n.get("plf")
    bicim = {l} | {l + e for e in ("n", "en", "s", "es", "e", "ns", "ens")} | ({pl, pl + "n"} if pl else set())
    # cümle başındaki büyük harfli kelime isim olmayabilir (Vergleich dich … = emir), alınmaz
    _capraz_sec(n["id"], {j for f in bicim for j, pos in _tok_idx.get(f, ()) if pos > 0})
for w in woerter:
    de = w["de"]
    # tek kelime, küçük harf (isim gibi yazılanlar ve çok kelimeli kalıplar dışarıda)
    if not re.fullmatch(r"[a-zäöüß]{3,}", de) or len(nsaetze.get(w["id"], [])) >= CAPRAZ_ESIK:
        continue
    adaylar = set()
    for ek in (("", "e", "en", "em", "er", "es") if w.get("kl") == "adj" and len(de) >= 4 else ("",)):
        f = de + ek
        adaylar |= {j for j, _ in _tok_idx.get(f, ())}
        adaylar |= {j for j, pos in _tok_idx.get(f.capitalize(), ()) if pos == 0}   # büyük harf yalnız cümle başında (ortada = isim)
    _capraz_sec(w["id"], adaylar)
dump("capraz.js", "CAPRAZ", capraz)
print(f"çapraz cümle dizini: {len(capraz)} öğe, {sum(len(x) for x in capraz.values())} cümle")

# Serbest yazma görevleri
aufgaben = []
ap = P("quellen", "aufgaben.txt")
if os.path.exists(ap):
    for i, line in enumerate(open(ap, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [x.strip() for x in line.split("|")]
        if len(parts) != 5:
            errors.append(f"aufgaben.txt:{i}: 5 alan olmalı")
            continue
        aufgaben.append({"id": f"a{len(aufgaben) + 1:02d}", "thema": parts[0], "typ": parts[1], "min": int(parts[2]), "de": parts[3], "tr": parts[4]})
dump("aufgaben.js", "AUFGABEN", aufgaben)

# Konular (Goethe/telc B1 Themen): "@ id | Almanca | Türkçe" tanımlar, "öğe | konu1,konu2" atamalar
themen, th_by = [], {}
tp = P("quellen", "themen.txt")
alle_ids = {n["id"] for n in nomen if not n.get("skip")} | {v["id"] for v in verben} | {w["id"] for w in woerter}
if os.path.exists(tp):
    for i, line in enumerate(open(tp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("@"):
            tid, de, tr = [x.strip() for x in line[1:].split("|")]
            th_by[tid] = {"id": tid, "de": de, "tr": tr, "items": []}
            themen.append(th_by[tid])
            continue
        iid, ts = [x.strip() for x in line.split("|")]
        if iid not in alle_ids:
            warnings.append(f"themen.txt:{i}: bilinmeyen öğe {iid}")
            continue
        for t in [x.strip() for x in ts.split(",") if x.strip() and x.strip() != "-"]:
            if t not in th_by:
                errors.append(f"themen.txt:{i}: bilinmeyen konu {t}")
            else:
                th_by[t]["items"].append(iid)
dump("themen.js", "THEMEN", themen)

print(f"{len(verben)} fiil anlamı ({sum(1 for v in verben if v.get('rahmen'))} kalıplı), "
      f"{len(nomen)} isim, {len(personen)} kişi, {len(adj_sache) + len(adj_person)} sıfat, "
      f"{len(woerter)} diğer kelime, {len(pakete)} paket, {regel_n} isimde artikel kuralı, "
      f"{sum(len(x) for x in saetze.values())} çeviri cümlesi ({len(saetze)} fiil), "
      f"{sum(len(x) for x in saetze_refl.values())} dönüşlü cümle, {sum(len(x) for x in nsaetze.values())} kelime cümlesi, {len(aufgaben)} yazma görevi, "
      f"{len(themen)} konu: " + ", ".join(f"{t['id']} {len(t['items'])}" for t in themen))
print("artikel kuralları:", ", ".join(f"-{k}→{v[0]} %{v[1]} ({v[2]})" for k, v in sorted(stat.items(), key=lambda kv: -kv[1][1])))
# ================= Gramer: quellen/grammatik/*.txt → daten/grammatik.js =================
# Biçim: quellen/grammatik/FORMAT.md. Alıştırma kimliği dosyadaki sıra (yeni alıştırma hep sona). Hata build'i durdurur, dağılım kuralları uyarı.
# Ayrıştırma ve denetim tek yerde: quellen/grammatik/pruef_grammatik.py (aynı kurallar; elle de çalıştırılabilir).
import importlib.util
_gspec = importlib.util.spec_from_file_location("pruef_grammatik", P("quellen", "grammatik", "pruef_grammatik.py"))
_gpm = importlib.util.module_from_spec(_gspec); sys.dont_write_bytecode = True; _gspec.loader.exec_module(_gpm)   # quellen/ içine __pycache__ yazılmasın
import glob
_gws = _gpm.g_wortschatz(ROOT)
grammatik = {}
for _gf in sorted(glob.glob(P("quellen", "grammatik", "*.txt"))):
    _gid, _g = _gpm.grammatik_lesen(_gf, _gws, errors, warnings)
    grammatik[_gid] = _g
for _gid, _g in grammatik.items():
    for _v in _g["kopf"]["voraus"] + _g["kopf"]["kontrast"]:
        if _v not in grammatik: warnings.append(f"grammatik/{_gid}: @voraus/@kontrast '{_v}' yok")
dump("grammatik.js", "GRAMMATIK", grammatik)
print(f"gramer: {len(grammatik)} konu, {sum(len(g['uebungen']) for g in grammatik.values())} alıştırma")

# Duy-seç (js/dinle.js "hoer"): quellen/minimalpaare.txt → daten/minimalpaare.js
def minimalpaare_lesen():
    fp = P("quellen", "minimalpaare.txt")
    out = {"kontrast": {}, "ciftler": [], "vurgu": []}
    if not os.path.exists(fp):
        return out
    gor = set()
    for i, line in enumerate(open(fp, encoding="utf-8"), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("@"):
            p = [x.strip() for x in line[1:].split("|")]
            if len(p) != 3 or not all(p):
                errors.append(f"minimalpaare.txt:{i}: '@ kimlik | ad | kanca' olmalı"); continue
            out["kontrast"][p[0]] = {"ad": p[1], "kanca": p[2]}
            continue
        p = [x.strip() for x in line.split("|")]
        if p and p[0] == "vurgu":
            if len(p) != 4 or not all(p) or not p[2].isdigit():
                errors.append(f"minimalpaare.txt:{i}: 'vurgu | he·ce·ler | sıra | Türkçe' olmalı"); continue
            art, _, w = p[1].rpartition(" ") if re.match(r"^(der|die|das) ", p[1]) else ("", "", p[1])
            h = w.split("·")
            if not (1 <= int(p[2]) <= len(h)) or len(h) < 2:
                errors.append(f"minimalpaare.txt:{i}: vurgu sırası hece sayısı dışında"); continue
            out["vurgu"].append({"art": art, "h": h, "v": int(p[2]) - 1, "tr": p[3]})
            continue
        if len(p) != 5 or not all(p):
            errors.append(f"minimalpaare.txt:{i}: 'kontrast | kelime1 | kelime2 | Türkçe1 | Türkçe2' olmalı"); continue
        if p[0] not in out["kontrast"]:
            errors.append(f"minimalpaare.txt:{i}: kontrast '{p[0]}' tanımlı değil (@ satırı)"); continue
        a, b = p[1], p[2]
        bare = lambda x: re.sub(r"^(der|die|das) ", "", x)
        if bare(a).lower() == bare(b).lower() or (p[0], a, b) in gor:
            errors.append(f"minimalpaare.txt:{i}: aynı kelime / tekrar eden çift"); continue
        gor.add((p[0], a, b))
        out["ciftler"].append({"k": p[0], "a": a, "b": b, "ta": p[3], "tb": p[4]})
    if out["vurgu"] and "vurgu" not in out["kontrast"]:
        errors.append("minimalpaare.txt: '@ vurgu' tanımı yok")
    return out
# 14.11: dinleme alıştırmaları kalktı (duy-seç dahil); minimalpaare.js artık üretilmez (quellen/minimalpaare.txt arşivde durur)

# index.html: js/css/daten dosyalarına içerik özeti (?v=) → tarayıcı önbelleği eski sürümü göstermez
import hashlib
def _surum(m):
    f = P(m.group(2))
    if not os.path.exists(f): return m.group(0)
    return m.group(1) + m.group(2) + "?v=" + hashlib.md5(open(f, "rb").read()).hexdigest()[:8] + '"'
_ih = P("index.html")
_alt = open(_ih, encoding="utf-8").read()
_neu = re.sub(r'((?:src|href)=")((?:js|css|daten)/[^"?]+)(?:\?v=[0-9a-f]+)?"', _surum, _alt)
if _neu != _alt:
    open(_ih, "w", encoding="utf-8").write(_neu)
# sw.js: önbelleğe alınacak dosyalar (index.html'deki ?v= adresleri + simgeler) ve sürüm (hepsinin özeti)
_assets = ["./", "manifest.webmanifest", "img/icon-192.png", "img/icon-512.png", "img/icon-maskable-512.png", "img/apple-touch-icon.png", "img/icon.svg"]
_assets += re.findall(r'(?:src|href)="((?:js|css|daten)/[^"]+\?v=[0-9a-f]+)"', _neu)
_sw = P("sw.js")
if os.path.exists(_sw):
    _ver = hashlib.md5((_neu + "".join(_assets)).encode("utf-8")).hexdigest()[:10]
    _salt = open(_sw, encoding="utf-8").read()
    _swneu = re.sub(r"/\*VERSION\*/.*?/\*VERSION_END\*/", "/*VERSION*/'" + _ver + "'/*VERSION_END*/", _salt)
    _swneu = re.sub(r"/\*ASSETS\*/.*?/\*ASSETS_END\*/", lambda m: "/*ASSETS*/" + json.dumps(_assets, ensure_ascii=False) + "/*ASSETS_END*/", _swneu, flags=re.S)
    if _swneu != _salt:
        open(_sw, "w", encoding="utf-8").write(_swneu)
for w in warnings:
    print("uyarı:", w)
for e in errors:
    print("HATA:", e)
sys.exit(1 if errors else 0)
