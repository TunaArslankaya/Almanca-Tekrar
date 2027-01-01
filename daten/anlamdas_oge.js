// daten/anlamdas_oge.js — elle düzenlenir (build üretmez). Öğe başına, YÖNLÜ eş / yakın anlamlılar (1.1.2027: 6 denetçi + 5 doğrulayıcı ajan).
// Anahtar öğe kimliği; g = güçlü (aranan yerine yazılırsa "tekrar dene", yine bulunamazsa küçük hata 'eş anlamlı'),
// z = zayıf (yalnız "tekrar dene"; bulunamazsa yanlış). Kelimeler sözlük biçiminde: isim artikelsiz, fiil mastar, sich / edat yok.
// Liste aranan → yazılan yönündedir (ständig: immer güçlü; immer: ständig zayıf). Çok anlamlı kelimeler burada öğe öğe ayrılır;
// daten/anlamdas.js grupları da geçerli, ama öğenin burada zayıf dediği kelime grupta güçlü olsa da zayıf sayılır (js/app.js anlamdasOf).
window.ANLAMDAS_OGE = {
  v001: { z: ['drehen', 'biegen'] },   // abbiegen
  v002: { g: ['losfahren'], z: ['starten', 'weggehen', 'wegfahren'] },   // abfahren
  v003: { z: ['geben', 'übergeben', 'einreichen', 'liefern'] },   // abgeben
  v004: { g: ['ankommen', 'abhängig', 'abhängig sein'] },   // abhängen von
  v005: { z: ['abnehmen', 'holen'] },   // abheben
  v006: { z: ['holen', 'mitnehmen', 'nehmen'] },   // abholen
  v007: { z: ['kopieren'] },   // abschreiben
  v008: { z: ['zurückweisen', 'absagen'] },   // ablehnen
  v009: { g: ['vereinbaren', 'ausmachen'], z: ['beschließen', 'verabreden', 'entfernen'] },   // abmachen
  v010: { z: ['entfernen', 'abmachen'] },   // abnehmen
  v012: { z: ['stornieren', 'ablehnen'] },   // absagen
  v013: { z: ['entscheiden', 'wählen'] },   // abstimmen über
  v014: { g: ['spülen', 'abspülen'], z: ['waschen'] },   // abwaschen
  v015: { g: ['aufpassen'], z: ['beachten'] },   // achten auf
  v016: { g: ['annehmen'], z: ['anerkennen', 'zustimmen'] },   // akzeptieren
  v017: { g: ['vergnügen'], z: ['Spaß haben', 'unterhalten'] },   // sich amüsieren
  v018: { g: ['untersuchen'], z: ['prüfen'] },   // analysieren
  v019: { z: ['bieten', 'vorschlagen'] },   // anbieten
  v020: { g: ['verändern'], z: ['wechseln'] },   // ändern
  v021: { z: ['akzeptieren', 'annehmen'] },   // anerkennen
  v022: { g: ['beginnen', 'starten'] },   // anfangen mit
  v023: { g: ['nennen'], z: ['mitteilen', 'eintragen', 'melden'] },   // angeben
  v024: { g: ['tragen'] },   // anhaben
  v025: { g: ['klicken'] },   // anklicken
  v026: { z: ['erreichen', 'kommen', 'eintreffen'] },   // ankommen
  v027: { g: ['abhängen'] },   // ankommen auf
  v028: { g: ['bekannt geben'], z: ['mitteilen', 'informieren', 'ansagen'] },   // ankündigen
  v029: { g: ['einschreiben', 'registrieren'], z: ['eintragen'] },   // sich anmelden
  v030: { g: ['einschreiben', 'registrieren'], z: ['eintragen'] },   // sich anmelden für
  v031: { g: ['akzeptieren'], z: ['vermuten', 'denken'] },   // annehmen
  v032: { z: ['telefonieren'] },   // anrufen
  v033: { g: ['kaufen'], z: ['besorgen'] },   // anschaffen
  v034: { z: ['verbinden'] },   // anschließen
  v035: { z: ['festmachen'] },   // sich anschnallen
  v036: { g: ['anschauen', 'angucken'], z: ['sehen', 'schauen', 'betrachten'] },   // sich(D) ansehen
  v037: { z: ['anreden', 'reden', 'rufen'] },   // ansprechen
  v038: { g: ['einstellen', 'einschalten', 'anmachen', 'anschalten'] },   // anstellen
  v039: { g: ['bemühen'], z: ['Mühe geben'] },   // sich anstrengen
  v040: { z: ['benutzen', 'verwenden', 'nutzen', 'gebrauchen'] },   // anwenden
  v041: { z: ['beantworten', 'reagieren'] },   // antworten
  v042: { g: ['beantworten'], z: ['reagieren'] },   // antworten auf
  v043: { z: ['zeigen', 'melden'] },   // anzeigen
  v044: { z: ['anhaben', 'tragen'] },   // anziehen
  v046: { z: ['jobben'] },   // arbeiten
  v047: { z: ['beschäftigen'] },   // arbeiten an
  v048: { z: ['nerven', 'aufregen'] },   // ärgern
  v049: { g: ['aufregen'], z: ['schimpfen'] },   // sich ärgern über
  v051: { z: ['bemerken', 'merken'] },   // auffallen
  v052: { z: ['bitten', 'verlangen', 'einladen', 'fordern'] },   // auffordern zu
  v053: { z: ['spielen', 'zeigen'] },   // aufführen
  v054: { z: ['abschicken', 'aufhören', 'verzichten'] },   // aufgeben
  v055: { z: ['stören', 'anhalten', 'stoppen', 'befinden'] },   // aufhalten
  v056: { g: ['aufbewahren'], z: ['sammeln', 'behalten', 'heben'] },   // aufheben
  v057: { z: ['beenden', 'aufgeben', 'Schluss machen'] },   // aufhören mit
  v058: { g: ['laden'] },   // aufladen
  v059: { z: ['lösen'] },   // auflösen
  v060: { z: ['aufzeichnen', 'speichern', 'akzeptieren'] },   // aufnehmen
  v061: { g: ['achten'], z: ['kümmern', 'betreuen'] },   // aufpassen auf
  v062: { g: ['Ordnung machen'], z: ['ordnen', 'putzen', 'sauber machen'] },   // aufräumen
  v063: { g: ['ärgern'], z: ['schimpfen'] },   // sich aufregen über
  v065: { z: ['erscheinen', 'vorkommen'] },   // auftreten
  v066: { g: ['wach werden'] },   // aufwachen
  v067: { g: ['drucken'] },   // ausdrucken
  v069: { z: ['eintragen', 'schreiben', 'ergänzen'] },   // ausfüllen
  v070: { z: ['bezahlen', 'zahlen'] },   // ausgeben für
  v071: { z: ['weggehen'] },   // ausgehen
  v072: { g: ['ausschalten', 'abschalten', 'vereinbaren', 'abmachen'], z: ['löschen'] },   // ausmachen
  v073: { g: ['reichen', 'genügen'] },   // ausreichen
  v074: { z: ['sagen', 'mitteilen'] },   // ausrichten
  v075: { g: ['erholen'], z: ['entspannen', 'schlafen'] },   // sich ausruhen
  v077: { z: ['scheinen', 'wirken'] },   // aussehen
  v078: { z: ['sprechen', 'sagen'] },   // aussprechen
  v079: { z: ['zeigen'] },   // ausstellen
  v080: { g: ['auswählen', 'wählen'], z: ['entscheiden', 'nehmen'] },   // sich(D) aussuchen
  v081: { g: ['aussuchen', 'wählen'], z: ['entscheiden'] },   // auswählen
  v082: { z: ['umziehen', 'wegziehen'] },   // ausziehen
  v084: { z: ['kochen'] },   // backen
  v085: { z: ['duschen', 'waschen', 'schwimmen'] },   // baden
  v086: { z: ['bauen', 'machen'] },   // basteln
  v087: { z: ['errichten', 'machen'] },   // bauen
  v088: { g: ['achten'], z: ['aufpassen', 'berücksichtigen'] },   // beachten
  v089: { z: ['bewerben', 'Antrag stellen'] },   // beantragen
  v090: { g: ['antworten'] },   // beantworten
  v091: { g: ['danken'] },   // sich bedanken bei für
  v092: { g: ['heißen'] },   // bedeuten
  v093: { z: ['helfen', 'benutzen'] },   // bedienen
  v094: { z: ['eilen'] },   // sich beeilen
  v095: { z: ['abschließen', 'fertig machen', 'aufhören'] },   // beenden
  v096: { z: ['sein', 'liegen', 'stehen'] },   // sich befinden
  v097: { g: ['treffen'] },   // begegnen
  v098: { g: ['anfangen', 'starten'] },   // beginnen mit
  v099: { z: ['mitkommen', 'mitgehen', 'bringen'] },   // begleiten
  v100: { z: ['erklären'] },   // begründen
  v101: { z: ['grüßen', 'empfangen', 'willkommen heißen'] },   // begrüßen
  v102: { z: ['aufbewahren', 'aufheben', 'halten'] },   // behalten
  v103: { z: ['heilen'] },   // behandeln
  v104: { z: ['sagen', 'meinen'] },   // behaupten
  v105: { z: ['stören', 'verhindern'] },   // behindern
  v107: { g: ['ankündigen', 'mitteilen'], z: ['informieren', 'veröffentlichen'] },   // bekannt geben
  v108: { g: ['kriegen', 'erhalten'], z: ['nehmen', 'empfangen'] },   // bekommen
  v109: { z: ['beschimpfen'] },   // beleidigen
  v110: { g: ['merken'], z: ['feststellen', 'erkennen', 'sehen'] },   // bemerken
  v111: { g: ['anstrengen'], z: ['Mühe geben', 'versuchen'] },   // sich bemühen um
  v112: { g: ['brauchen'], z: ['bedürfen'] },   // benötigen
  v113: { g: ['verwenden', 'nutzen', 'gebrauchen'], z: ['anwenden'] },   // benutzen
  v114: { z: ['sehen', 'zuschauen', 'anschauen'] },   // beobachten
  v115: { z: ['helfen', 'informieren'] },   // beraten
  v116: { g: ['ausrechnen'], z: ['rechnen', 'kalkulieren'] },   // berechnen
  v117: { z: ['erzählen', 'informieren', 'sprechen'] },   // berichten über
  v120: { z: ['kaputt machen', 'zerstören', 'schaden'] },   // beschädigen
  v121: { z: ['kümmern', 'interessieren'] },   // sich beschäftigen mit
  v122: { g: ['entscheiden', 'entschließen'], z: ['vereinbaren'] },   // beschließen
  v123: { z: ['erklären', 'darstellen'] },   // beschreiben
  v124: { z: ['klagen', 'schimpfen'] },   // sich beschweren über
  v125: { z: ['melden'] },   // sich beschweren bei
  v126: { z: ['belegen', 'reservieren'] },   // besetzen
  v127: { z: ['besuchen', 'ansehen', 'anschauen'] },   // besichtigen
  v128: { z: ['haben'] },   // besitzen
  v129: { z: ['kaufen', 'holen', 'organisieren', 'mitbringen'] },   // besorgen
  v130: { z: ['diskutieren', 'reden', 'sprechen'] },   // besprechen
  v131: { z: ['zustimmen', 'zusagen'] },   // bestätigen
  v132: { g: ['schaffen'] },   // bestehen
  v137: { g: ['teilnehmen', 'mitmachen'] },   // sich beteiligen an
  v138: { g: ['kümmern'], z: ['aufpassen', 'pflegen', 'sorgen'] },   // betreuen
  v139: { z: ['lügen', 'belügen'] },   // betrügen
  v140: { z: ['rühren'] },   // bewegen
  v142: { z: ['zeigen', 'belegen'] },   // beweisen
  v143: { z: ['beantragen'] },   // sich bewerben um
  v145: { g: ['zahlen'] },   // bezahlen
  v146: { g: ['anbieten'], z: ['geben', 'vorschlagen'] },   // bieten
  v147: { z: ['fragen', 'wünschen', 'verlangen'] },   // bitten um
  v152: { z: ['grillen', 'kochen'] },   // braten
  v153: { g: ['benötigen'] },   // brauchen
  v154: { z: ['kaputt machen', 'zerbrechen'] },   // brechen
  v155: { z: ['anhalten', 'stoppen'] },   // bremsen
  v157: { z: ['mitbringen', 'holen'] },   // bringen
  v158: { g: ['reservieren'], z: ['bestellen'] },   // buchen
  v160: { g: ['bedanken'] },   // danken
  v161: { g: ['bedanken'] },   // danken für
  v162: { z: ['beschreiben', 'zeigen', 'spielen', 'erklären'] },   // darstellen
  v164: { g: ['schmücken'] },   // dekorieren
  v165: { g: ['glauben', 'meinen'], z: ['nachdenken', 'überlegen'] },   // denken
  v166: { z: ['erinnern', 'merken', 'nachdenken'] },   // denken an
  v167: { z: ['nützen', 'helfen'] },   // dienen
  v168: { z: ['besprechen', 'sprechen', 'reden', 'streiten'] },   // diskutieren über
  v170: { z: ['wenden', 'filmen'] },   // drehen
  v171: { g: ['ausdrucken'] },   // drucken
  v172: { z: ['pressen'] },   // drücken
  v173: { z: ['können'] },   // dürfen
  v174: { z: ['baden'] },   // duschen
  v177: { z: ['passen'] },   // sich eignen für
  v178: { g: ['beeilen'] },   // eilen
  v179: { z: ['einsteigen'] },   // einbrechen
  v180: { z: ['erinnern'] },   // einfallen
  v181: { z: ['wirken'] },   // beeinflussen
  v182: { z: ['ergänzen', 'kleben', 'hinzufügen'] },   // einfügen
  v183: { z: ['importieren', 'beginnen', 'starten'] },   // einführen
  v184: { z: ['vereinbaren', 'verständigen'] },   // sich einigen auf
  v185: { g: ['einkaufen gehen'], z: ['kaufen'] },   // einkaufen
  v187: { g: ['nehmen'], z: ['schlucken', 'benutzen'] },   // einnehmen
  v188: { g: ['verpacken'], z: ['packen'] },   // einpacken
  v189: { z: ['möblieren'] },   // einrichten
  v190: { g: ['anmachen', 'anschalten', 'anstellen'] },   // einschalten
  v191: { z: ['benutzen', 'verwenden', 'nutzen'] },   // einsetzen
  v193: { g: ['anstellen'], z: ['regeln'] },   // einstellen
  v194: { z: ['aufschreiben', 'schreiben', 'notieren'] },   // eintragen
  v195: { z: ['hineingehen', 'hereinkommen', 'beitreten'] },   // eintreten
  v196: { z: ['überweisen'] },   // einzahlen
  v197: { z: ['umziehen'] },   // einziehen
  v198: { z: ['begrüßen', 'bekommen', 'erhalten'] },   // empfangen
  v199: { g: ['raten'], z: ['vorschlagen'] },   // empfehlen
  v200: { g: ['aufhören'] },   // enden
  v201: { z: ['finden', 'herausfinden', 'bemerken'] },   // entdecken
  v202: { z: ['wegmachen', 'abmachen', 'abnehmen'] },   // entfernen
  v203: { z: ['beinhalten'] },   // enthalten
  v204: { z: ['kündigen'] },   // entlassen
  v205: { g: ['beschließen'], z: ['entschließen'] },   // entscheiden
  v206: { z: ['wählen', 'auswählen', 'aussuchen'] },   // sich entscheiden für
  v207: { g: ['entscheiden'], z: ['beschließen'] },   // sich entschließen zu
  v208: { g: ['verzeihen'] },   // entschuldigen
  v210: { g: ['wegwerfen'] },   // entsorgen
  v211: { z: ['entwickeln', 'bilden'] },   // entstehen
  v213: { z: ['verbessern'] },   // entwickeln
  v214: { g: ['passieren', 'geschehen'], z: ['stattfinden', 'vorkommen'] },   // sich ereignen
  v215: { z: ['hören', 'lernen', 'herausfinden'] },   // erfahren von
  v216: { z: ['entdecken', 'entwickeln'] },   // erfinden
  v217: { z: ['brauchen', 'verlangen', 'benötigen'] },   // erfordern
  v218: { z: ['realisieren'] },   // erfüllen
  v219: { z: ['ausfüllen', 'vervollständigen'] },   // ergänzen
  v220: { g: ['bekommen', 'kriegen'], z: ['empfangen'] },   // erhalten
  v221: { g: ['steigern'], z: ['heben'] },   // erhöhen
  v222: { g: ['ausruhen'], z: ['entspannen'] },   // sich erholen von
  v224: { z: ['merken', 'denken'] },   // sich erinnern an
  v225: { z: ['krank werden'] },   // sich erkälten
  v226: { z: ['kennen', 'bemerken', 'merken', 'sehen'] },   // erkennen
  v227: { z: ['beschreiben', 'erläutern', 'zeigen'] },   // erklären
  v228: { g: ['informieren', 'fragen'] },   // sich erkundigen nach
  v229: { z: ['genehmigen', 'zulassen', 'lassen'] },   // erlauben
  v230: { z: ['leben', 'erfahren'] },   // erleben
  v231: { z: ['regeln', 'machen', 'besorgen'] },   // erledigen
  v233: { z: ['essen'] },   // sich ernähren
  v234: { g: ['aufmachen'], z: ['öffnen'] },   // eröffnen
  v235: { z: ['bekommen', 'ankommen', 'schaffen'] },   // erreichen
  v236: { z: ['fürchten', 'Angst haben'] },   // erschrecken
  v237: { z: ['austauschen', 'bezahlen'] },   // ersetzen
  v238: { z: ['herstellen', 'machen', 'schreiben', 'vorbereiten'] },   // erstellen
  v239: { z: ['rechnen', 'warten', 'hoffen'] },   // erwarten
  v240: { z: ['berichten', 'sprechen', 'sagen'] },   // erzählen von
  v241: { z: ['ausbilden'] },   // erziehen
  v243: { z: ['gehen', 'reisen'] },   // fahren
  v244: { z: ['stürzen', 'hinfallen'] },   // fallen
  v245: { z: ['fassen', 'festnehmen'] },   // fangen
  v246: { z: ['fangen', 'greifen', 'halten'] },   // fassen
  v247: { z: ['ausruhen'] },   // faulenzen
  v248: { z: ['vermissen'] },   // fehlen
  v250: { g: ['Fernsehen schauen'] },   // fernsehen
  v251: { z: ['halten', 'fassen'] },   // festhalten
  v252: { g: ['festsetzen', 'bestimmen'], z: ['vereinbaren', 'entscheiden'] },   // festlegen
  v253: { g: ['verhaften'], z: ['fangen', 'fassen'] },   // festnehmen
  v254: { g: ['festlegen', 'bestimmen'], z: ['vereinbaren'] },   // festsetzen
  v256: { z: ['bemerken', 'herausfinden', 'merken'] },   // feststellen
  v257: { z: ['bezahlen'] },   // finanzieren
  v258: { z: ['denken'] },   // finden
  v260: { g: ['flüchten'], z: ['weglaufen'] },   // fliehen
  v261: { z: ['laufen'] },   // fließen
  v262: { z: ['verfolgen'] },   // folgen
  v263: { g: ['verlangen'] },   // fordern
  v264: { g: ['unterstützen'], z: ['helfen'] },   // fördern
  v265: { g: ['weiterführen'], z: ['weitermachen'] },   // fortsetzen
  v266: { g: ['Foto machen', 'Fotos machen'], z: ['aufnehmen'] },   // fotografieren
  v269: { z: ['essen'] },   // fressen
  v270: { z: ['warten'] },   // sich freuen auf
  v271: { z: ['froh sein'] },   // sich freuen über
  v272: { z: ['kalt sein'] },   // frieren
  v274: { z: ['spüren', 'empfinden'] },   // sich fühlen
  v275: { z: ['spüren', 'empfinden'] },   // fühlen
  v276: { g: ['leiten'], z: ['bringen', 'begleiten'] },   // führen
  v277: { z: ['klappen', 'gehen', 'laufen', 'arbeiten'] },   // funktionieren
  v278: { g: ['Angst haben'], z: ['erschrecken'] },   // sich fürchten vor
  v280: { z: ['versprechen', 'versichern'] },   // garantieren
  v281: { z: ['reichen', 'schenken'] },   // geben
  v282: { g: ['benutzen', 'verwenden', 'nutzen'], z: ['brauchen'] },   // gebrauchen
  v283: { z: ['mögen', 'schmecken'] },   // gefallen
  v284: { z: ['laufen', 'fahren'] },   // gehen
  v287: { z: ['schaffen', 'klappen'] },   // gelingen
  v288: { z: ['gültig sein'] },   // gelten
  v289: { z: ['erlauben', 'bestätigen', 'zulassen', 'zustimmen'] },   // genehmigen
  v291: { g: ['reichen', 'ausreichen'] },   // genügen
  v292: { g: ['passieren', 'ereignen'], z: ['vorkommen', 'stattfinden'] },   // geschehen
  v293: { z: ['siegen'] },   // gewinnen
  v294: { z: ['gewohnt sein'] },   // sich gewöhnen an
  v295: { z: ['schütten'] },   // gießen
  v296: { z: ['denken', 'meinen', 'vertrauen'] },   // glauben
  v297: { z: ['vertrauen'] },   // glauben an
  v298: { z: ['Glück wünschen'] },   // gratulieren zu
  v299: { z: ['fassen', 'nehmen', 'halten', 'fangen'] },   // greifen
  v300: { z: ['braten'] },   // grillen
  v301: { z: ['eröffnen', 'aufbauen'] },   // gründen
  v302: { z: ['begrüßen'] },   // grüßen
  v303: { g: ['schauen'], z: ['sehen', 'ansehen', 'anschauen'] },   // gucken
  v304: { z: ['besitzen'] },   // haben
  v306: { z: ['festhalten', 'stoppen', 'anhalten'] },   // halten
  v307: { z: ['denken', 'finden', 'meinen'] },   // halten von
  v308: { z: ['erzählen'] },   // handeln von
  v309: { z: ['aufhängen'] },   // hängen
  v310: { z: ['nicht mögen'] },   // hassen
  v311: { g: ['hochheben'], z: ['aufheben'] },   // heben
  v313: { z: ['nennen'] },   // heißen
  v314: { z: ['erwärmen', 'wärmen'] },   // heizen
  v315: { g: ['unterstützen'] },   // helfen
  v316: { g: ['unterstützen'] },   // helfen bei
  v317: { g: ['produzieren'], z: ['machen'] },   // herstellen
  v318: { z: ['lassen', 'zurücklassen'] },   // hinterlassen
  v319: { z: ['zeigen', 'aufmerksam machen'] },   // hinweisen auf
  v320: { z: ['laden'] },   // hochladen
  v321: { z: ['erwarten', 'wünschen'] },   // hoffen auf
  v322: { z: ['bringen', 'abholen', 'besorgen'] },   // holen
  v323: { z: ['zuhören'] },   // hören
  v326: { g: ['benachrichtigen'], z: ['Bescheid geben', 'mitteilen'] },   // informieren über
  v327: { g: ['erkundigen'], z: ['herausfinden'] },   // sich informieren über
  v328: { z: ['einrichten'] },   // installieren
  v330: { z: ['beschäftigen'] },   // sich interessieren für
  v331: { g: ['täuschen'], z: ['einen Fehler machen'] },   // sich irren
  v332: { z: ['streiten'] },   // kämpfen für
  v333: { z: ['einkaufen', 'anschaffen', 'besorgen'] },   // kaufen
  v334: { z: ['wissen', 'erkennen'] },   // kennen
  v335: { z: ['treffen'] },   // kennenlernen
  v336: { g: ['beschweren'], z: ['jammern'] },   // klagen über
  v337: { g: ['funktionieren'], z: ['gelingen', 'gehen', 'laufen'] },   // klappen
  v338: { z: ['lösen', 'erklären'] },   // klären
  v339: { z: ['einfügen'] },   // kleben
  v340: { z: ['steigen'] },   // klettern
  v341: { g: ['anklicken'], z: ['drücken'] },   // klicken
  v342: { z: ['läuten'] },   // klingeln
  v343: { g: ['anhören'] },   // klingen
  v344: { z: ['schlagen'] },   // klopfen
  v345: { z: ['braten', 'zubereiten', 'Essen machen'] },   // kochen
  v346: { z: ['ankommen'] },   // kommen
  v347: { z: ['dürfen', 'schaffen'] },   // können
  v348: { g: ['verbrauchen'] },   // konsumieren
  v349: { g: ['prüfen', 'überprüfen'] },   // kontrollieren
  v351: { z: ['verbessern'] },   // korrigieren
  v352: { z: ['betragen'] },   // kosten
  v353: { g: ['bekommen', 'erhalten'], z: ['nehmen'] },   // kriegen
  v355: { z: ['sorgen', 'interessieren', 'betreuen', 'beschäftigen'] },   // sich kümmern um
  v356: { z: ['entlassen'] },   // kündigen
  v358: { z: ['lachen'] },   // lächeln
  v359: { z: ['lächeln'] },   // lachen über
  v360: { z: ['ankommen'] },   // landen
  v361: { g: ['Langeweile haben'] },   // sich langweilen
  v362: { z: ['verlassen', 'hinterlassen'] },   // lassen
  v363: { g: ['rennen'], z: ['gehen', 'joggen'] },   // laufen
  v364: { z: ['wohnen', 'erleben'] },   // leben
  v365: { z: ['stellen', 'setzen', 'tun'] },   // legen
  v367: { g: ['ausleihen', 'borgen'] },   // leihen
  v368: { z: ['kaufen', 'gönnen'] },   // sich(D) leisten
  v369: { g: ['führen'], z: ['organisieren'] },   // leiten
  v370: { z: ['studieren', 'erfahren'] },   // lernen
  v372: { z: ['mögen', 'gern haben', 'lieb haben'] },   // lieben
  v373: { z: ['bringen', 'abgeben', 'schicken'] },   // liefern
  v374: { z: ['sein', 'stehen', 'befinden'] },   // liegen
  v376: { z: ['wert sein'] },   // sich lohnen
  v377: { g: ['abfahren'], z: ['losgehen', 'starten'] },   // losfahren
  v378: { z: ['ausmachen', 'wegmachen'] },   // löschen
  v379: { z: ['klären'] },   // lösen
  v381: { g: ['tun'] },   // machen
  v382: { z: ['zeichnen', 'streichen'] },   // malen
  v383: { z: ['kennzeichnen', 'zeichnen', 'ankreuzen'] },   // markieren
  v384: { g: ['denken', 'glauben'], z: ['sagen wollen', 'finden'] },   // meinen
  v385: { z: ['Bescheid sagen', 'Bescheid geben', 'anrufen', 'kontaktieren'] },   // sich melden bei
  v386: { z: ['behalten', 'erinnern'] },   // sich(D) merken
  v388: { z: ['leihen', 'ausleihen'] },   // mieten
  v389: { z: ['vermischen', 'verwechseln'] },   // mischen
  v390: { z: ['informieren', 'sagen', 'benachrichtigen', 'bekannt geben'] },   // mitteilen
  v391: { g: ['wollen'], z: ['wünschen'] },   // möchten
  v392: { g: ['gern haben'], z: ['lieben', 'gefallen'] },   // mögen
  v393: { z: ['sollen'] },   // müssen
  v394: { g: ['überlegen'], z: ['denken'] },   // nachdenken über
  v395: { g: ['nachsehen', 'nachschauen'], z: ['suchen'] },   // nachschlagen
  v397: { z: ['näher kommen'] },   // sich nähern
  v398: { z: ['bekommen', 'kriegen'] },   // nehmen
  v399: { z: ['sagen', 'angeben', 'rufen'] },   // nennen
  v400: { g: ['benutzen', 'verwenden', 'gebrauchen'] },   // nutzen
  v401: { g: ['helfen', 'nutzen'], z: ['dienen'] },   // nützen
  v402: { z: ['bekannt geben', 'herausgeben'] },   // veröffentlichen
  v403: { g: ['aufmachen'], z: ['eröffnen'] },   // öffnen
  v405: { z: ['aufräumen', 'organisieren', 'sortieren'] },   // ordnen
  v406: { z: ['planen', 'veranstalten', 'regeln'] },   // organisieren
  v407: { z: ['einpacken', 'vorbereiten'] },   // packen
  v409: { z: ['gehen', 'stehen'] },   // passen
  v410: { z: ['stehen'] },   // passen zu
  v411: { g: ['geschehen', 'ereignen'], z: ['vorkommen'] },   // passieren
  v412: { z: ['setzen'] },   // pflanzen
  v413: { z: ['betreuen', 'kümmern', 'sorgen'] },   // pflegen
  v414: { g: ['vorhaben'], z: ['organisieren'] },   // planen
  v415: { g: ['versuchen', 'ausprobieren'], z: ['testen', 'kosten'] },   // probieren
  v416: { g: ['herstellen'] },   // produzieren
  v417: { z: ['demonstrieren'] },   // protestieren gegen
  v418: { g: ['kontrollieren', 'überprüfen'], z: ['testen', 'untersuchen'] },   // prüfen
  v419: { g: ['reinigen', 'sauber machen'], z: ['waschen', 'aufräumen'] },   // putzen
  v421: { g: ['empfehlen'], z: ['schätzen', 'vermuten'] },   // raten
  v423: { z: ['antworten'] },   // reagieren auf
  v424: { z: ['verwirklichen', 'durchführen', 'erfüllen'] },   // realisieren
  v425: { g: ['erwarten'] },   // rechnen mit
  v426: { g: ['sprechen'], z: ['unterhalten', 'diskutieren'] },   // reden über
  v427: { g: ['senken', 'verringern'] },   // reduzieren
  v428: { z: ['ordnen', 'organisieren', 'erledigen', 'klären'] },   // regeln
  v430: { g: ['genügen', 'ausreichen'] },   // reichen
  v431: { g: ['putzen', 'sauber machen'], z: ['waschen'] },   // reinigen
  v432: { z: ['verreisen', 'fahren'] },   // reisen
  v434: { g: ['laufen'] },   // rennen
  v436: { g: ['buchen'], z: ['bestellen'] },   // reservieren
  v437: { z: ['helfen', 'schützen'] },   // retten
  v438: { z: ['stinken'] },   // riechen nach
  v439: { z: ['schreien', 'holen', 'anrufen'] },   // rufen
  v440: { z: ['erzählen', 'sprechen', 'mitteilen'] },   // sagen
  v441: { z: ['aufheben', 'sparen'] },   // sammeln
  v443: { z: ['gelingen', 'bewältigen'] },   // schaffen
  v445: { z: ['vermuten', 'raten', 'glauben', 'denken'] },   // schätzen
  v446: { g: ['gucken'], z: ['sehen', 'ansehen', 'anschauen'] },   // schauen
  v447: { z: ['leuchten', 'aussehen', 'wirken'] },   // scheinen
  v448: { z: ['geben'] },   // schenken
  v449: { g: ['senden'], z: ['abschicken'] },   // schicken
  v450: { z: ['drücken', 'stoßen'] },   // schieben
  v452: { z: ['beschweren', 'ärgern', 'schreien'] },   // schimpfen über
  v454: { z: ['hauen', 'besiegen'] },   // schlagen
  v455: { g: ['zumachen'], z: ['abschließen'] },   // schließen
  v456: { z: ['gefallen'] },   // schmecken
  v458: { g: ['schmutzig machen'] },   // verschmutzen
  v463: { z: ['rufen'] },   // schreien
  v465: { z: ['sichern'] },   // schützen vor
  v466: { g: ['still sein', 'ruhig sein'] },   // schweigen
  v469: { z: ['ansehen', 'schauen'] },   // sehen
  v470: { z: ['befinden'] },   // sein
  v471: { g: ['schicken'], z: ['abschicken'] },   // senden
  v472: { z: ['stellen', 'legen'] },   // setzen
  v473: { g: ['hinsetzen'], z: ['sitzen'] },   // sich setzen
  v474: { g: ['speichern'], z: ['schützen'] },   // sichern
  v475: { g: ['gewinnen'] },   // siegen
  v478: { g: ['fallen', 'untergehen'] },   // sinken
  v479: { z: ['setzen'] },   // sitzen
  v480: { z: ['müssen'] },   // sollen
  v481: { z: ['kümmern', 'betreuen'] },   // sorgen für
  v482: { g: ['Sorgen machen'], z: ['kümmern'] },   // sich sorgen um
  v483: { z: ['sammeln', 'zurücklegen'] },   // sparen
  v484: { g: ['Spaziergang machen'], z: ['wandern'] },   // spazieren gehen
  v485: { g: ['sichern'] },   // speichern
  v487: { g: ['reden'], z: ['unterhalten'] },   // sprechen mit
  v488: { g: ['reden', 'unterhalten'], z: ['diskutieren'] },   // sprechen über
  v490: { g: ['abwaschen'], z: ['waschen'] },   // spülen
  v491: { g: ['fühlen'], z: ['empfinden', 'merken'] },   // spüren
  v492: { g: ['kommen'] },   // stammen aus
  v493: { g: ['beginnen', 'anfangen'], z: ['losgehen', 'abfliegen', 'abfahren'] },   // starten
  v494: { z: ['passieren', 'geschehen'] },   // stattfinden
  v495: { g: ['saugen', 'Staub saugen'], z: ['putzen'] },   // staubsaugen
  v496: { z: ['beißen'] },   // stechen
  v497: { z: ['legen', 'tun', 'einstecken'] },   // stecken
  v498: { z: ['sein'] },   // stehen
  v499: { g: ['klauen'] },   // stehlen
  v500: { g: ['ansteigen'], z: ['klettern', 'zunehmen', 'erhöhen'] },   // steigen
  v501: { z: ['legen', 'tun'] },   // stellen
  v503: { g: ['richtig sein'], z: ['wahr sein'] },   // stimmen
  v504: { z: ['riechen'] },   // stinken
  v505: { g: ['anhalten'], z: ['aufhalten', 'halten'] },   // stoppen
  v506: { z: ['belästigen'] },   // stören
  v507: { z: ['schieben', 'schlagen', 'drücken', 'schubsen'] },   // stoßen
  v509: { z: ['diskutieren', 'zanken'] },   // sich streiten mit
  v510: { z: ['lernen'] },   // studieren
  v511: { g: ['hinfallen', 'fallen'] },   // stürzen
  v514: { z: ['volltanken'] },   // tanken
  v517: { z: ['umtauschen', 'wechseln', 'austauschen'] },   // tauschen
  v518: { z: ['verteilen', 'aufteilen'] },   // teilen
  v519: { g: ['mitmachen'], z: ['beitreten', 'dabei sein', 'beteiligen'] },   // teilnehmen an
  v520: { z: ['anrufen', 'sprechen'] },   // telefonieren mit
  v521: { g: ['ausprobieren'], z: ['prüfen', 'probieren', 'überprüfen', 'kontrollieren', 'versuchen'] },   // testen
  v522: { z: ['schreiben'] },   // tippen
  v523: { z: ['anhaben', 'anziehen', 'transportieren', 'bringen'] },   // tragen
  v524: { z: ['üben'] },   // trainieren
  v525: { z: ['tragen', 'bringen', 'liefern'] },   // transportieren
  v526: { z: ['vorstellen'] },   // träumen von
  v527: { g: ['begegnen'], z: ['sehen'] },   // treffen
  v528: { z: ['verabreden', 'sehen'] },   // sich treffen mit
  v529: { g: ['machen'] },   // treiben
  v530: { z: ['verlassen', 'scheiden', 'Schluss machen'] },   // sich trennen von
  v533: { z: ['föhnen', 'abtrocknen'] },   // trocknen
  v534: { g: ['machen'], z: ['erledigen'] },   // tun
  v536: { z: ['vorbeifahren'] },   // überholen
  v537: { g: ['nachdenken'], z: ['denken'] },   // sich(D) überlegen
  v538: { z: ['schlafen', 'bleiben'] },   // übernachten
  v540: { g: ['kontrollieren', 'prüfen'], z: ['checken', 'testen', 'nachsehen'] },   // überprüfen
  v542: { z: ['wundern'] },   // überraschen
  v543: { z: ['überzeugen'] },   // überreden
  v544: { z: ['dolmetschen'] },   // übersetzen
  v546: { z: ['schicken', 'senden', 'zahlen', 'bezahlen'] },   // überweisen
  v547: { z: ['überreden'] },   // überzeugen von
  v548: { z: ['drücken'] },   // umarmen
  v549: { z: ['drehen', 'umschauen'] },   // sich umdrehen
  v550: { z: ['behandeln', 'verhalten', 'zurechtkommen', 'klarkommen'] },   // umgehen mit
  v551: { z: ['wechseln'] },   // umsteigen
  v552: { z: ['tauschen', 'austauschen', 'wechseln'] },   // umtauschen
  v553: { z: ['ziehen', 'einziehen'] },   // umziehen
  v554: { z: ['anziehen', 'wechseln'] },   // sich umziehen
  v555: { z: ['stören'] },   // unterbrechen
  v556: { g: ['reden', 'sprechen'], z: ['plaudern', 'diskutieren'] },   // sich unterhalten mit
  v557: { g: ['reden', 'sprechen'], z: ['diskutieren', 'plaudern'] },   // sich unterhalten über
  v558: { g: ['machen'], z: ['tun'] },   // unternehmen
  v559: { g: ['lehren'], z: ['beibringen'] },   // unterrichten
  v560: { g: ['auseinanderhalten'], z: ['erkennen', 'trennen'] },   // unterscheiden
  v561: { g: ['unterzeichnen'] },   // unterschreiben
  v562: { z: ['markieren'] },   // unterstreichen
  v563: { z: ['helfen', 'fördern'] },   // unterstützen
  v564: { z: ['prüfen', 'überprüfen', 'behandeln'] },   // untersuchen
  v565: { z: ['auslösen', 'führen'] },   // verursachen
  v566: { z: ['treffen', 'ausmachen', 'abmachen', 'vereinbaren'] },   // sich verabreden mit
  v568: { g: ['ändern'], z: ['wechseln'] },   // verändern
  v569: { g: ['ändern'] },   // sich verändern
  v570: { z: ['korrigieren', 'entwickeln'] },   // verbessern
  v572: { z: ['anschließen', 'binden'] },   // verbinden
  v573: { z: ['konsumieren', 'brauchen'] },   // verbrauchen
  v574: { z: ['anzünden', 'brennen'] },   // verbrennen
  v576: { z: ['gewinnen', 'bekommen'] },   // verdienen
  v577: { g: ['ausmachen', 'abmachen'], z: ['verabreden', 'festlegen', 'beschließen'] },   // vereinbaren
  v580: { g: ['amüsieren', 'Spaß haben'], z: ['feiern'] },   // sich vergnügen
  v582: { g: ['festnehmen'] },   // verhaften
  v583: { g: ['benehmen'], z: ['umgehen', 'behandeln', 'handeln'] },   // sich verhalten
  v584: { z: ['vermeiden', 'behindern', 'hindern'] },   // verhindern
  v586: { g: ['fordern'], z: ['wollen', 'bitten'] },   // verlangen
  v588: { z: ['weggehen', 'trennen'] },   // verlassen
  v589: { g: ['vertrauen'] },   // sich verlassen auf
  v590: { g: ['verirren'], z: ['verfahren'] },   // sich verlaufen
  v595: { z: ['verhindern'] },   // vermeiden
  v597: { z: ['fehlen'] },   // vermissen
  v598: { g: ['annehmen', 'glauben'], z: ['denken', 'schätzen', 'meinen', 'raten'] },   // vermuten
  v599: { g: ['einpacken'], z: ['packen'] },   // verpacken
  v600: { g: ['versäumen'] },   // verpassen
  v601: { z: ['sagen', 'erzählen'] },   // verraten
  v602: { z: ['reisen', 'wegfahren', 'abreisen'] },   // verreisen
  v603: { g: ['verpassen'] },   // versäumen
  v604: { z: ['verlegen'] },   // verschieben
  v605: { z: ['schreiben'] },   // verschreiben
  v606: { z: ['verloren gehen'] },   // verschwinden
  v608: { z: ['zusagen'] },   // versprechen
  v609: { z: ['verbergen', 'aufbewahren'] },   // verstecken
  v610: { z: ['kapieren', 'hören', 'begreifen'] },   // verstehen
  v611: { g: ['auskommen'], z: ['klarkommen', 'zurechtkommen', 'einigen'] },   // sich verstehen mit
  v612: { g: ['probieren'], z: ['testen', 'ausprobieren'] },   // versuchen
  v613: { g: ['austeilen'], z: ['aufteilen', 'teilen'] },   // verteilen
  v614: { g: ['verlassen'], z: ['glauben'] },   // vertrauen
  v615: { z: ['ersetzen'] },   // vertreten
  v616: { z: ['bestrafen'] },   // verurteilen
  v617: { z: ['vertauschen', 'mischen'] },   // verwechseln mit
  v618: { g: ['benutzen', 'gebrauchen', 'nutzen'], z: ['einsetzen', 'anwenden'] },   // verwenden
  v619: { g: ['vergeben'], z: ['entschuldigen'] },   // verzeihen
  v620: { z: ['aufgeben'] },   // verzichten auf
  v621: { z: ['zubereiten', 'organisieren', 'fertig machen'] },   // vorbereiten
  v623: { g: ['planen'], z: ['wollen', 'beabsichtigen', 'vornehmen'] },   // vorhaben
  v624: { g: ['passieren', 'geschehen'] },   // vorkommen
  v625: { z: ['lesen'] },   // vorlesen
  v626: { z: ['empfehlen', 'raten', 'anbieten'] },   // vorschlagen
  v627: { z: ['präsentieren', 'bekannt machen'] },   // vorstellen
  v629: { z: ['träumen', 'denken'] },   // sich(D) vorstellen
  v630: { z: ['aufwachsen', 'groß werden', 'zunehmen'] },   // wachsen
  v631: { g: ['auswählen', 'aussuchen'], z: ['entscheiden', 'abstimmen'] },   // wählen
  v632: { z: ['spazieren', 'spazieren gehen'] },   // wandern
  v634: { z: ['erwarten', 'abwarten'] },   // warten auf
  v635: { z: ['abwaschen', 'spülen', 'putzen'] },   // waschen
  v636: { z: ['duschen', 'baden'] },   // sich waschen
  v637: { z: ['tauschen', 'austauschen', 'umtauschen', 'ändern'] },   // wechseln
  v638: { g: ['aufwecken'] },   // wecken
  v639: { g: ['schmerzen'] },   // wehtun
  v640: { z: ['ablehnen'] },   // sich weigern
  v642: { z: ['fragen', 'melden', 'kontaktieren'] },   // sich wenden an
  v644: { g: ['schmeißen'], z: ['wegwerfen'] },   // werfen
  v646: { z: ['protestieren'] },   // widersprechen
  v650: { z: ['helfen', 'aussehen', 'scheinen'] },   // wirken
  v651: { z: ['kennen'] },   // wissen
  v652: { g: ['leben'] },   // wohnen
  v653: { g: ['möchten'], z: ['mögen', 'wünschen'] },   // wollen
  v654: { z: ['überraschen', 'staunen'] },   // sich wundern über
  v656: { z: ['wollen', 'möchten', 'hoffen'] },   // sich(D) wünschen
  v657: { g: ['bezahlen'] },   // zahlen
  v658: { z: ['rechnen'] },   // zählen
  v659: { z: ['malen'] },   // zeichnen
  v661: { g: ['campen'] },   // zelten
  v662: { z: ['kaputt machen', 'vernichten'] },   // zerstören
  v664: { z: ['vorbereiten', 'kochen', 'machen'] },   // zubereiten
  v665: { z: ['hören', 'anhören'] },   // zuhören
  v666: { g: ['schließen'] },   // zumachen
  v668: { g: ['klarkommen'], z: ['umgehen', 'auskommen', 'verstehen', 'schaffen'] },   // zurechtkommen mit
  v669: { z: ['annehmen', 'zustimmen', 'akzeptieren'] },   // zusagen
  v671: { g: ['zusehen'], z: ['ansehen', 'anschauen', 'beobachten', 'gucken'] },   // zuschauen
  v672: { z: ['einverstanden sein', 'akzeptieren', 'genehmigen', 'bestätigen'] },   // zustimmen
  v673: { z: ['bezweifeln'] },   // zweifeln an
  v675: { z: ['abkühlen', 'kalt stellen'] },   // kühlen
  v677: { z: ['erkranken'] },   // leiden an
  v679: { g: ['aufheben'], z: ['behalten', 'lagern', 'verstecken'] },   // aufbewahren
  v680: { z: ['bürsten'] },   // kämmen
  v681: { g: ['fühlen'], z: ['spüren', 'finden'] },   // empfinden
  v682: { z: ['kosten', 'ausmachen', 'sein'] },   // betragen
  v683: { z: ['kommen', 'ankommen', 'erreichen'] },   // gelangen
  v684: { z: ['einfallen'] },   // kommen auf
  v685: { z: ['schenken'] },   // spenden
  v686: { g: ['rufen'], z: ['anrufen', 'holen', 'verständigen'] },   // alarmieren
  v687: { z: ['unterrichten', 'schulen'] },   // ausbilden
  v688: { g: ['schaffen'], z: ['lösen', 'überwinden', 'meistern'] },   // bewältigen
  v689: { z: ['machen', 'realisieren', 'veranstalten', 'organisieren'] },   // durchführen
  v690: { z: ['kündigen', 'austreten'] },   // sich abmelden
  v691: { g: ['rausfinden'], z: ['erfahren', 'feststellen', 'entdecken', 'finden'] },   // herausfinden
  v692: { z: ['übersetzen'] },   // dolmetschen
  v694: { g: ['fürchten'], z: ['Sorgen machen', 'Angst haben'] },   // befürchten
  v695: { g: ['unterschreiben'] },   // unterzeichnen
  v696: { g: ['Mitglied werden'], z: ['eintreten', 'teilnehmen'] },   // beitreten
  v697: { z: ['verursachen', 'bringen'] },   // führen zu
  v698: { g: ['erlauben'], z: ['genehmigen', 'lassen'] },   // zulassen
  v700: { g: ['vorhaben'], z: ['planen', 'entscheiden', 'beschließen', 'wollen'] },   // sich(D) vornehmen
  v701: { z: ['leisten', 'erlauben', 'belohnen'] },   // sich(D) gönnen
  v702: { z: ['verstärken'] },   // stärken
  n0001: { g: ['Bild'], z: ['Zeichnung', 'Grafik'] },   // die Abbildung
  n0003: { z: ['Abreise', 'Abflug', 'Start'] },   // die Abfahrt
  n0004: { g: ['Müll'] },   // der Abfall
  n0005: { g: ['Mülleimer'], z: ['Papierkorb', 'Mülltonne'] },   // der Abfalleimer
  n0006: { g: ['Abi'] },   // das Abitur
  n0007: { g: ['Abo'] },   // das Abonnement
  n0008: { z: ['Diplom', 'Zeugnis', 'Ende'] },   // der Abschluss
  n0009: { g: ['Teil'], z: ['Absatz', 'Kapitel'] },   // der Abschnitt
  n0011: { z: ['Plan', 'Vorhaben', 'Ziel'] },   // die Absicht
  n0012: { z: ['Bereich'] },   // die Abteilung
  n0013: { g: ['Anschrift'] },   // die Adresse
  n0014: { z: ['Idee', 'Vorstellung'] },   // die Ahnung
  n0015: { z: ['Kampagne', 'Veranstaltung', 'Aktivität'] },   // die Aktion
  n0016: { z: ['Veranstaltung', 'Tätigkeit', 'Beschäftigung'] },   // die Aktivität
  n0022: { g: ['Altenheim', 'Seniorenheim'], z: ['Pflegeheim'] },   // das Altersheim
  n0023: { z: ['Möglichkeit', 'Option', 'Wahl'] },   // die Alternative
  n0025: { g: ['Behörde'], z: ['Büro'] },   // das Amt
  n0026: { z: ['Firma'] },   // der Anbieter
  n0027: { z: ['Sonderangebot', 'Vorschlag'] },   // das Angebot
  n0028: { g: ['Veränderung'], z: ['Wechsel'] },   // die Änderung
  n0029: { g: ['Beginn'], z: ['Start'] },   // der Anfang
  n0030: { g: ['Information'], z: ['Auskunft', 'Daten'] },   // die Angabe
  n0031: { g: ['Verwandte'], z: ['Familienmitglied'] },   // der Angehörige
  n0032: { g: ['Verwandte'], z: ['Familienmitglied'] },   // die Angehörige
  n0033: { g: ['Furcht'], z: ['Sorge', 'Panik', 'Schreck'] },   // die Angst
  n0035: { z: ['Anhang', 'Stereoanlage', 'Musikanlage'] },   // die Anlage
  n0036: { g: ['Gebrauchsanweisung', 'Bedienungsanleitung', 'Gebrauchsanleitung'], z: ['Anweisung'] },   // die Anleitung
  n0037: { z: ['Registrierung', 'Einschreibung', 'Rezeption', 'Empfang'] },   // die Anmeldung
  n0038: { g: ['Anzeige', 'Inserat'] },   // die Annonce
  n0039: { z: ['Begrüßung'] },   // die Anrede
  n0040: { g: ['Telefonanruf'], z: ['Telefonat', 'Telefongespräch'] },   // der Anruf
  n0041: { z: ['Mailbox'] },   // der Anrufbeantworter
  n0042: { g: ['Durchsage'] },   // die Ansage
  n0043: { z: ['Verbindung'] },   // der Anschluss
  n0044: { z: ['Recht', 'Forderung'] },   // der Anspruch
  n0045: { g: ['Mitarbeiter'], z: ['Arbeitnehmer', 'Beschäftigte', 'Personal'] },   // der Angestellte
  n0046: { g: ['Mitarbeiterin'], z: ['Arbeitnehmerin', 'Beschäftigte', 'Personal'] },   // die Angestellte
  n0047: { z: ['Bewerbung', 'Formular', 'Anfrage'] },   // der Antrag
  n0049: { g: ['Rechtsanwalt'] },   // der Anwalt
  n0050: { g: ['Rechtsanwältin'] },   // die Anwältin
  n0051: { g: ['Annonce', 'Inserat'], z: ['Werbung'] },   // die Anzeige
  n0053: { g: ['Appartement'], z: ['Wohnung', 'Studio'] },   // das Apartment
  n0056: { g: ['Gerät'], z: ['Maschine'] },   // der Apparat
  n0057: { z: ['Lust', 'Hunger'] },   // der Appetit
  n0058: { g: ['Job'], z: ['Stelle', 'Beruf', 'Tätigkeit', 'Arbeitsplatz', 'Beschäftigung'] },   // die Arbeit
  n0059: { z: ['Arbeitnehmer', 'Mitarbeiter'] },   // der Arbeiter
  n0060: { g: ['Arbeitsgenehmigung'] },   // die Arbeitserlaubnis
  n0062: { g: ['Stelle', 'Job', 'Arbeitsstelle'], z: ['Arbeit'] },   // der Arbeitsplatz
  n0063: { g: ['Stelle', 'Arbeitsplatz', 'Job'], z: ['Arbeit'] },   // die Arbeitsstelle
  n0065: { z: ['Wut', 'Problem', 'Stress', 'Streit'] },   // der Ärger
  n0067: { z: ['Typ', 'Weise', 'Stil', 'Sorte'] },   // die Art
  n0068: { z: ['Bericht', 'Beitrag', 'Text'] },   // der Artikel
  n0069: { g: ['Doktor'] },   // der Arzt
  n0070: { z: ['Doktorin'] },   // die Ärztin
  n0072: { z: ['Luft'] },   // der Atem
  n0073: { z: ['Halt', 'Pause'] },   // der Aufenthalt
  n0074: { z: ['Forderung', 'Mahnung', 'Bitte'] },   // die Aufforderung
  n0075: { z: ['Übung', 'Pflicht', 'Auftrag', 'Hausaufgabe'] },   // die Aufgabe
  n0076: { z: ['Aufzeichnung'] },   // die Aufnahme
  n0077: { z: ['Bestellung', 'Aufgabe'] },   // der Auftrag
  n0078: { z: ['Konzert', 'Vorstellung', 'Show'] },   // der Auftritt
  n0079: { g: ['Fahrstuhl', 'Lift'] },   // der Aufzug
  n0081: { g: ['Moment'], z: ['Zeitpunkt'] },   // der Augenblick
  n0082: { g: ['Berufsausbildung'], z: ['Lehre', 'Bildung'] },   // die Ausbildung
  n0083: { z: ['Begriff', 'Aussage', 'Wort'] },   // der Ausdruck
  n0084: { z: ['Kopie'] },   // der Ausdruck
  n0085: { z: ['Ausgang'] },   // die Ausfahrt
  n0086: { z: ['Reise', 'Tour', 'Fahrt'] },   // der Ausflug
  n0087: { z: ['Kosten', 'Auflage'] },   // die Ausgabe
  n0088: { z: ['Ausfahrt', 'Ausstieg'] },   // der Ausgang
  n0089: { z: ['Aushilfskraft', 'Hilfe', 'Helfer'] },   // die Aushilfe
  n0090: { g: ['Information'], z: ['Angabe'] },   // die Auskunft
  n0092: { z: ['Fremde'] },   // der Ausländer
  n0094: { g: ['Blick', 'Ausblick'], z: ['Sicht', 'Chance', 'Erwartung', 'Landschaft'] },   // die Aussicht
  n0096: { z: ['Messe'] },   // die Ausstellung
  n0097: { z: ['Angebot', 'Wahl'] },   // die Auswahl
  n0098: { g: ['Personalausweis'], z: ['Pass'] },   // der Ausweis
  n0099: { g: ['Wagen'], z: ['Pkw'] },   // das Auto
  n0102: { g: ['Schriftsteller'], z: ['Verfasser'] },   // der Autor
  n0103: { z: ['Bäcker'] },   // die Bäckerei
  n0104: { g: ['Badezimmer'] },   // das Bad
  n0105: { g: ['Wanne'] },   // die Badewanne
  n0106: { g: ['Zug', 'Eisenbahn'], z: ['Straßenbahn'] },   // die Bahn
  n0107: { g: ['Tram'], z: ['Bahn'] },   // die Straßenbahn
  n0108: { g: ['Metro'] },   // die U-Bahn
  n0109: { z: ['Station', 'Haltestelle'] },   // der Bahnhof
  n0110: { g: ['Gleis'] },   // der Bahnsteig
  n0120: { z: ['Kneipe'] },   // die Bar
  n0121: { z: ['Geld', 'Kleingeld'] },   // das Bargeld
  n0124: { z: ['Akku'] },   // die Batterie
  n0125: { z: ['Magen'] },   // der Bauch
  n0126: { z: ['Gebäude', 'Baustelle'] },   // der Bau
  n0127: { z: ['Bau'] },   // die Baustelle
  n0128: { g: ['Landwirt'] },   // der Bauer
  n0131: { z: ['Bedürfnis', 'Nachfrage'] },   // der Bedarf
  n0132: { z: ['Sinn'] },   // die Bedeutung
  n0133: { g: ['Gebrauchsanweisung', 'Anleitung', 'Gebrauchsanleitung'] },   // die Bedienungsanleitung
  n0134: { z: ['Voraussetzung'] },   // die Bedingung
  n0135: { g: ['Anfang'], z: ['Start'] },   // der Beginn
  n0136: { z: ['Grund', 'Erklärung'] },   // die Begründung
  n0137: { g: ['Amt'] },   // die Behörde
  n0140: { z: ['Gebühr', 'Artikel'] },   // der Beitrag
  n0143: { g: ['Quittung'], z: ['Kassenbon', 'Bon', 'Rechnung'] },   // der Beleg
  n0145: { z: ['Rat'] },   // die Beratung
  n0146: { g: ['Gebiet'], z: ['Feld', 'Fläche', 'Fach', 'Branche'] },   // der Bereich
  n0147: { z: ['Gebirge'] },   // der Berg
  n0148: { z: ['Artikel', 'Nachricht', 'Reportage', 'Meldung'] },   // der Bericht
  n0149: { z: ['Job', 'Arbeit'] },   // der Beruf
  n0150: { z: ['Arbeit', 'Job', 'Tätigkeit', 'Hobby'] },   // die Beschäftigung
  n0151: { z: ['Nachricht', 'Mitteilung', 'Antwort'] },   // der Bescheid
  n0152: { z: ['Erklärung', 'Darstellung'] },   // die Beschreibung
  n0153: { g: ['Sitzung', 'Meeting'], z: ['Gespräch', 'Versammlung'] },   // die Besprechung
  n0154: { z: ['Verbesserung', 'Heilung'] },   // die Besserung
  n0155: { z: ['Zustimmung', 'Genehmigung'] },   // die Bestätigung
  n0156: { z: ['Gast', 'Besucher'] },   // der Besuch
  n0157: { g: ['Summe'], z: ['Menge', 'Geld'] },   // der Betrag
  n0158: { z: ['Pfleger', 'Erzieher', 'Babysitter'] },   // der Betreuer
  n0159: { z: ['Pflege', 'Aufsicht'] },   // die Betreuung
  n0160: { g: ['Firma', 'Unternehmen'], z: ['Fabrik', 'Werk'] },   // der Betrieb
  n0163: { z: ['Einwohner', 'Volk'] },   // die Bevölkerung
  n0165: { z: ['Beleg'] },   // der Beweis
  n0166: { z: ['Antrag'] },   // die Bewerbung
  n0167: { z: ['Einwohner', 'Mieter', 'Nachbar'] },   // der Bewohner
  n0168: { g: ['Verhältnis'], z: ['Partnerschaft', 'Kontakt'] },   // die Beziehung
  n0169: { g: ['Bücherei'] },   // die Bibliothek
  n0171: { g: ['Foto'], z: ['Gemälde', 'Abbildung'] },   // das Bild
  n0172: { g: ['Monitor'] },   // der Bildschirm
  n0174: { z: ['Glühbirne'] },   // die Birne
  n0175: { z: ['Wunsch'] },   // die Bitte
  n0176: { z: ['Seite', 'Papier'] },   // das Blatt
  n0177: { z: ['Stift'] },   // der Bleistift
  n0178: { g: ['Aussicht', 'Ausblick'], z: ['Sicht'] },   // der Blick
  n0183: { g: ['Fußboden'], z: ['Erde'] },   // der Boden
  n0184: { z: ['Blatt'] },   // der Bogen
  n0185: { z: ['Schiff'] },   // das Boot
  n0186: { z: ['Konsulat', 'Nachricht'] },   // die Botschaft
  n0190: { z: ['Schreiben'] },   // der Brief
  n0191: { z: ['Postkasten'] },   // der Briefkasten
  n0192: { g: ['Marke'] },   // die Briefmarke
  n0193: { g: ['Postbote'] },   // der Briefträger
  n0194: { g: ['Portemonnaie', 'Geldbeutel', 'Geldbörse'] },   // die Brieftasche
  n0196: { g: ['Prospekt'], z: ['Flyer', 'Katalog'] },   // die Broschüre
  n0198: { g: ['Semmel'] },   // das Brötchen
  n0203: { g: ['Buchladen'] },   // die Buchhandlung
  n0207: { z: ['Schloss'] },   // die Burg
  n0208: { g: ['Staatsbürger'], z: ['Einwohner'] },   // der Bürger
  n0215: { z: ['Kantine', 'Mensa'] },   // die Cafeteria
  n0216: { g: ['Gelegenheit', 'Möglichkeit'], z: ['Glück', 'Aussicht'] },   // die Chance
  n0217: { g: ['Boss'], z: ['Leiter', 'Vorgesetzte', 'Direktor'] },   // der Chef
  n0219: { g: ['Sofa'] },   // die Couch
  n0220: { z: ['Salbe', 'Sahne'] },   // die Creme
  n0224: { g: ['Frau'] },   // die Dame
  n0226: { z: ['Beschreibung', 'Präsentation'] },   // die Darstellung
  n0227: { z: ['Dokument'] },   // die Datei
  n0229: { z: ['Informationen', 'Angaben'] },   // die (Pl.) Daten
  n0230: { z: ['Zeit', 'Zeitraum', 'Frist'] },   // die Dauer
  n0231: { z: ['Bettdecke'] },   // die Decke
  n0232: { z: ['Einfall', 'Meinung', 'Idee'] },   // der Gedanke
  n0233: { z: ['Monument'] },   // das Denkmal
  n0234: { g: ['Einzelheit'] },   // das Detail
  n0236: { z: ['Akzent', 'Mundart'] },   // der Dialekt
  n0237: { z: ['Gespräch'] },   // der Dialog
  n0238: { z: ['Einbrecher', 'Räuber'] },   // der Dieb
  n0239: { z: ['Service', 'Schicht', 'Arbeit'] },   // der Dienst
  n0240: { g: ['Sache'], z: ['Gegenstand', 'Zeug'] },   // das Ding
  n0241: { z: ['Abschluss', 'Zeugnis'] },   // das Diplom
  n0242: { g: ['Leiter'], z: ['Chef', 'Rektor', 'Geschäftsführer'] },   // der Direktor
  n0243: { g: ['Disco', 'Disko', 'Club'] },   // die Diskothek
  n0244: { z: ['Gespräch', 'Debatte', 'Streit'] },   // die Diskussion
  n0245: { g: ['Entfernung'], z: ['Abstand', 'Strecke'] },   // die Distanz
  n0246: { g: ['Arzt'] },   // der Doktor
  n0247: { z: ['Unterlagen', 'Papiere', 'Urkunde', 'Beleg', 'Schein'] },   // das Dokument
  n0250: { z: ['Büchse', 'Schachtel'] },   // die Dose
  n0251: { g: ['Schmutz'] },   // der Dreck
  n0255: { z: ['Stress'] },   // der Druck
  n0256: { g: ['Ansage'] },   // die Durchsage
  n0261: { z: ['Heirat', 'Hochzeit'] },   // die Ehe
  n0262: { g: ['Frau'], z: ['Partnerin'] },   // die Ehefrau
  n0263: { z: ['Paar'] },   // das Ehepaar
  n0265: { z: ['Hektik'] },   // die Eile
  n0267: { z: ['Dieb'] },   // der Einbrecher
  n0268: { z: ['Diebstahl'] },   // der Einbruch
  n0269: { z: ['Meinung'] },   // der Eindruck
  n0270: { z: ['Eingang', 'Zufahrt'] },   // die Einfahrt
  n0271: { g: ['Idee'], z: ['Gedanke'] },   // der Einfall
  n0272: { z: ['Wirkung', 'Auswirkung'] },   // der Einfluss
  n0273: { z: ['Einleitung', 'Vorstellung'] },   // die Einführung
  n0274: { z: ['Einfahrt', 'Eintritt', 'Tür'] },   // der Eingang
  n0275: { g: ['Einkaufen'], z: ['Shopping'] },   // der Einkauf
  n0276: { g: ['Verdienst'], z: ['Gehalt', 'Lohn', 'Einnahme'] },   // das Einkommen
  n0278: { z: ['Einkommen', 'Gewinn', 'Umsatz'] },   // die Einnahme
  n0279: { z: ['Möbel', 'Ausstattung', 'Institution'] },   // die Einrichtung
  n0280: { z: ['Einschreibebrief'] },   // das Einschreiben
  n0281: { z: ['Eingang', 'Zugang', 'Eintrittspreis', 'Ticket'] },   // der Eintritt
  n0282: { g: ['Bewohner'], z: ['Bürger', 'Bevölkerung'] },   // der Einwohner
  n0284: { g: ['Detail'] },   // die Einzelheit
  n0287: { g: ['Bahn'], z: ['Zug'] },   // die Eisenbahn
  n0289: { z: ['Rezeption', 'Anmeldung', 'Begrüßung'] },   // der Empfang
  n0290: { z: ['Käufer'] },   // der Empfänger
  n0291: { g: ['Rat', 'Ratschlag'], z: ['Tipp', 'Vorschlag'] },   // die Empfehlung
  n0292: { z: ['Schluss'] },   // das Ende
  n0293: { z: ['Kraft', 'Strom'] },   // die Energie
  n0294: { g: ['Enkelkind', 'Enkelsohn'] },   // der Enkel
  n0295: { g: ['Distanz'], z: ['Abstand', 'Strecke'] },   // die Entfernung
  n0296: { g: ['Kündigung'], z: ['Rauswurf'] },   // die Entlassung
  n0297: { g: ['Entschluss'], z: ['Beschluss', 'Urteil', 'Wahl'] },   // die Entscheidung
  n0298: { g: ['Verzeihung'] },   // die Entschuldigung
  n0300: { z: ['Fortschritt', 'Veränderung'] },   // die Entwicklung
  n0301: { z: ['Boden', 'Welt', 'Planet'] },   // die Erde
  n0302: { g: ['Parterre'] },   // das Erdgeschoss
  n0303: { z: ['Vorfall', 'Erlebnis', 'Veranstaltung', 'Sache'] },   // das Ereignis
  n0304: { z: ['Erlebnis', 'Kenntnisse', 'Praxis'] },   // die Erfahrung
  n0306: { z: ['Leistung', 'Glück'] },   // der Erfolg
  n0307: { g: ['Resultat'], z: ['Folge', 'Lösung', 'Ende'] },   // das Ergebnis
  n0308: { g: ['Steigerung'], z: ['Anstieg', 'Zunahme'] },   // die Erhöhung
  n0309: { z: ['Ruhe', 'Pause', 'Entspannung'] },   // die Erholung
  n0310: { z: ['Andenken', 'Gedächtnis'] },   // die Erinnerung
  n0311: { z: ['Schnupfen', 'Grippe', 'Husten'] },   // die Erkältung
  n0312: { z: ['Begründung', 'Beschreibung', 'Definition'] },   // die Erklärung
  n0313: { g: ['Genehmigung'], z: ['Zustimmung', 'Zulassung'] },   // die Erlaubnis
  n0314: { z: ['Erfahrung', 'Ereignis', 'Abenteuer'] },   // das Erlebnis
  n0315: { g: ['Rabatt'], z: ['Preisnachlass', 'Nachlass', 'Vergünstigung'] },   // die Ermäßigung
  n0316: { z: ['Essen', 'Diät'] },   // die Ernährung
  n0318: { z: ['Einweihung', 'Öffnung', 'Beginn'] },   // die Eröffnung
  n0319: { z: ['Ersatzteil', 'Entschädigung', 'Alternative', 'Austausch'] },   // der Ersatz
  n0320: { z: ['Volljährige'] },   // der Erwachsene
  n0321: { g: ['Geschichte'], z: ['Märchen', 'Roman'] },   // die Erzählung
  n0322: { z: ['Bildung', 'Ausbildung'] },   // die Erziehung
  n0323: { z: ['Gericht', 'Mahlzeit', 'Speise', 'Lebensmittel'] },   // das Essen
  n0325: { g: ['Fachmann', 'Spezialist'], z: ['Profi', 'Kenner'] },   // der Experte
  n0326: { g: ['Ausfuhr'] },   // der Export
  n0327: { g: ['Werk'], z: ['Betrieb', 'Firma'] },   // die Fabrik
  n0328: { z: ['Schulfach', 'Unterricht', 'Regal', 'Gebiet'] },   // das Fach
  n0329: { g: ['Experte', 'Spezialist'], z: ['Profi'] },   // der Fachmann
  n0330: { g: ['Expertin', 'Spezialistin'] },   // die Fachfrau
  n0331: { g: ['Experten', 'Spezialisten'], z: ['Fachkräfte', 'Profis'] },   // die (Pl.) Fachleute
  n0332: { z: ['Talent', 'Begabung', 'Können', 'Kompetenz'] },   // die Fähigkeit
  n0333: { z: ['Schiff', 'Boot'] },   // die Fähre
  n0334: { g: ['Straße'], z: ['Weg', 'Spur'] },   // die Fahrbahn
  n0335: { z: ['Autofahrer', 'Chauffeur'] },   // der Fahrer
  n0336: { g: ['Fahrschein', 'Ticket'], z: ['Karte'] },   // die Fahrkarte
  n0337: { z: ['Plan'] },   // der Fahrplan
  n0338: { g: ['Rad'] },   // das Fahrrad
  n0339: { z: ['Wagen', 'Auto', 'Kraftfahrzeug'] },   // das Fahrzeug
  n0340: { z: ['Grund', 'Element', 'Aspekt'] },   // der Faktor
  n0341: { z: ['Situation', 'Lage'] },   // der Fall
  n0342: { z: ['Verwandtschaft'] },   // die Familie
  n0343: { g: ['Vorstellungskraft'], z: ['Kreativität'] },   // die Fantasie
  n0345: { g: ['Karneval'], z: ['Fastnacht'] },   // der Fasching
  n0346: { z: ['Irrtum', 'Problem'] },   // der Fehler
  n0347: { g: ['Fest', 'Party'], z: ['Veranstaltung'] },   // die Feier
  n0348: { z: ['Arbeitsende', 'Arbeitsschluss'] },   // der Feierabend
  n0349: { z: ['Fest', 'Festtag', 'Ferien', 'Urlaub'] },   // der Feiertag
  n0350: { g: ['Acker'], z: ['Bereich', 'Gebiet', 'Fläche'] },   // das Feld
  n0353: { g: ['TV'], z: ['Fernseher'] },   // das Fernsehen
  n0354: { g: ['Fernsehgerät', 'Fernsehapparat'], z: ['Fernsehen', 'TV'] },   // der Fernseher
  n0355: { g: ['Feier'], z: ['Party', 'Feiertag', 'Festival'] },   // das Fest
  n0356: { z: ['Laufwerk'] },   // die Festplatte
  n0357: { z: ['Öl', 'Butter'] },   // das Fett
  n0358: { z: ['Brand', 'Flamme'] },   // das Feuer
  n0361: { z: ['Temperatur'] },   // das Fieber
  n0362: { z: ['Körper', 'Form'] },   // die Figur
  n0363: { g: ['Spielfilm'], z: ['Kinofilm'] },   // der Film
  n0365: { g: ['Betrieb', 'Unternehmen'], z: ['Gesellschaft'] },   // die Firma
  n0366: { z: ['Oberfläche', 'Gebiet', 'Platz', 'Raum'] },   // die Fläche
  n0368: { z: ['Schmutz'] },   // der Fleck
  n0371: { z: ['Ausbruch'] },   // die Flucht
  n0372: { g: ['Trödelmarkt'], z: ['Markt'] },   // der Flohmarkt
  n0374: { z: ['Flugreise'] },   // der Flug
  n0375: { g: ['Airport'], z: ['Flugplatz'] },   // der Flughafen
  n0376: { z: ['Maschine', 'Flieger'] },   // das Flugzeug
  n0377: { g: ['Gang', 'Korridor'], z: ['Diele', 'Eingang'] },   // der Flur
  n0378: { z: ['Strom'] },   // der Fluss
  n0380: { g: ['Konsequenz'], z: ['Ergebnis', 'Wirkung', 'Auswirkung', 'Resultat'] },   // die Folge
  n0381: { z: ['Anspruch', 'Bitte', 'Wunsch', 'Nachfrage'] },   // die Forderung
  n0382: { g: ['Unterstützung'], z: ['Hilfe', 'Zuschuss'] },   // die Förderung
  n0383: { z: ['Gestalt', 'Figur'] },   // die Form
  n0384: { z: ['Antrag', 'Fragebogen'] },   // das Formular
  n0385: { z: ['Untersuchung', 'Recherche', 'Studie', 'Wissenschaft'] },   // die Forschung
  n0386: { g: ['Weiterbildung'], z: ['Kurs', 'Seminar', 'Schulung', 'Ausbildung'] },   // die Fortbildung
  n0387: { z: ['Entwicklung', 'Verbesserung'] },   // der Fortschritt
  n0388: { z: ['Folge'] },   // die Fortsetzung
  n0390: { g: ['Bild', 'Fotografie'], z: ['Aufnahme'] },   // das Foto
  n0391: { g: ['Kamera'] },   // der Fotoapparat
  n0393: { z: ['Foto', 'Bild'] },   // die Fotografie
  n0395: { z: ['Dame', 'Ehefrau'] },   // die Frau
  n0396: { z: ['Unabhängigkeit'] },   // die Freiheit
  n0397: { z: ['Ferien'] },   // die Freizeit
  n0398: { z: ['Spaß', 'Glück', 'Vergnügen'] },   // die Freude
  n0399: { z: ['Bekannte', 'Kumpel', 'Partner'] },   // der Freund
  n0400: { z: ['Beziehung'] },   // die Freundschaft
  n0401: { g: ['Frieden'] },   // der Friede
  n0402: { g: ['Frisör'] },   // der Friseur
  n0403: { g: ['Haarschnitt'] },   // die Frisur
  n0404: { z: ['Termin', 'Dauer', 'Zeitraum', 'Deadline'] },   // die Frist
  n0405: { z: ['Obst'] },   // die Frucht
  n0407: { g: ['Fahrerlaubnis'] },   // der Führerschein
  n0408: { z: ['Besichtigung', 'Leitung', 'Rundgang'] },   // die Führung
  n0412: { z: ['Passant'] },   // der Fußgänger
  n0416: { z: ['Flur', 'Korridor'] },   // der Gang
  n0419: { z: ['Kleiderständer'] },   // die Garderobe
  n0422: { z: ['Besucher', 'Besuch', 'Kunde'] },   // der Gast
  n0423: { g: ['Restaurant', 'Lokal', 'Gasthaus'], z: ['Wirtschaft', 'Kneipe'] },   // die Gaststätte
  n0424: { z: ['Haus', 'Bau'] },   // das Gebäude
  n0425: { z: ['Kuchen', 'Plätzchen', 'Keks'] },   // das Gebäck
  n0426: { g: ['Region', 'Gegend'], z: ['Bereich', 'Zone', 'Fläche'] },   // das Gebiet
  n0427: { g: ['Berge'] },   // das Gebirge
  n0428: { g: ['Bedienungsanleitung', 'Anleitung', 'Gebrauchsanleitung'] },   // die Gebrauchsanweisung
  n0429: { z: ['Kosten', 'Preis', 'Beitrag'] },   // die Gebühr
  n0432: { z: ['Vers'] },   // das Gedicht
  n0434: { z: ['Risiko'] },   // die Gefahr
  n0435: { z: ['Haft'] },   // das Gefängnis
  n0436: { z: ['Eindruck', 'Emotion'] },   // das Gefühl
  n0437: { z: ['Konkurrent', 'Feind'] },   // der Gegner
  n0438: { g: ['Gebiet', 'Region'], z: ['Umgebung', 'Nähe'] },   // die Gegend
  n0439: { z: ['Gegenteil', 'Unterschied', 'Widerspruch'] },   // der Gegensatz
  n0440: { g: ['Ding', 'Sache'], z: ['Objekt'] },   // der Gegenstand
  n0441: { z: ['Gegensatz'] },   // das Gegenteil
  n0442: { g: ['Lohn'], z: ['Einkommen', 'Verdienst'] },   // das Gehalt
  n0446: { g: ['Bankautomat'], z: ['Automat'] },   // der Geldautomat
  n0447: { g: ['Chance', 'Möglichkeit'] },   // die Gelegenheit
  n0448: { z: ['Gesellschaft', 'Gruppe'] },   // die Gemeinschaft
  n0451: { z: ['Koffer', 'Tasche'] },   // das Gepäck
  n0452: { g: ['Apparat'], z: ['Maschine', 'Werkzeug'] },   // das Gerät
  n0453: { z: ['Speise', 'Essen', 'Mahlzeit'] },   // das Gericht
  n0454: { g: ['Laden'], z: ['Firma', 'Kaufhaus'] },   // das Geschäft
  n0455: { z: ['Mitbringsel'] },   // das Geschenk
  n0456: { z: ['Erzählung', 'Märchen', 'Vergangenheit'] },   // die Geschichte
  n0457: { z: ['Teller', 'Abwasch'] },   // das Geschirr
  n0459: { z: ['Aroma'] },   // der Geschmack
  n0460: { g: ['Tempo'] },   // die Geschwindigkeit
  n0461: { g: ['Tempolimit', 'Geschwindigkeitsbegrenzung'] },   // die Geschwindigkeitsbeschränkung
  n0463: { z: ['Firma', 'Unternehmen', 'Gemeinschaft'] },   // die Gesellschaft
  n0464: { z: ['Recht', 'Regel', 'Vorschrift'] },   // das Gesetz
  n0466: { g: ['Unterhaltung'], z: ['Besprechung', 'Diskussion', 'Dialog', 'Telefonat'] },   // das Gespräch
  n0468: { z: ['Trinken'] },   // das Getränk
  n0469: { z: ['Kraft', 'Macht'] },   // die Gewalt
  n0472: { z: ['Profit', 'Preis', 'Verdienst', 'Einnahme'] },   // der Gewinn
  n0474: { z: ['Unwetter', 'Sturm'] },   // das Gewitter
  n0475: { z: ['Angewohnheit'] },   // die Gewohnheit
  n0479: { z: ['Becher', 'Tasse'] },   // das Glas
  n0480: { z: ['Bahnsteig', 'Schiene'] },   // das Gleis
  n0481: { z: ['Chance', 'Freude'] },   // das Glück
  n0482: { g: ['Gratulation'] },   // der Glückwunsch
  n0484: { z: ['Herr'] },   // der Gott
  n0485: { z: ['Diagramm', 'Abbildung', 'Schaubild'] },   // die Grafik
  n0486: { z: ['Rasen', 'Wiese'] },   // das Gras
  n0487: { g: ['Glückwunsch'] },   // die Gratulation
  n0490: { z: ['Erkältung'] },   // die Grippe
  n0491: { z: ['Höhe', 'Nummer'] },   // die Größe
  n0492: { z: ['Ursache', 'Anlass', 'Motiv', 'Begründung'] },   // der Grund
  n0493: { z: ['Platz', 'Gelände'] },   // das Grundstück
  n0494: { z: ['Team', 'Gemeinschaft'] },   // die Gruppe
  n0496: { z: ['Turnen', 'Sport'] },   // die Gymnastik
  n0500: { g: ['Hühnchen'], z: ['Huhn'] },   // das Hähnchen
  n0503: { z: ['Saal', 'Salon', 'Lobby', 'Sporthalle'] },   // die Halle
  n0504: { g: ['Schwimmhalle'], z: ['Schwimmbad', 'Bad'] },   // das Hallenbad
  n0506: { g: ['Haltestelle', 'Station'], z: ['Stopp'] },   // der Halt
  n0507: { g: ['Station', 'Halt'], z: ['Bushaltestelle'] },   // die Haltestelle
  n0510: { z: ['Meister', 'Techniker'] },   // der Handwerker
  n0511: { z: ['Geschäft'] },   // der Handel
  n0512: { z: ['Verkäufer', 'Kaufmann', 'Geschäftsmann'] },   // der Händler
  n0513: { g: ['Mobiltelefon', 'Smartphone'], z: ['Telefon'] },   // das Handy
  n0515: { z: ['Bahnhof'] },   // der Hauptbahnhof
  n0516: { z: ['Gebäude', 'Wohnung'] },   // das Haus
  n0517: { z: ['Hausarbeit', 'Aufgabe'] },   // die Hausaufgabe
  n0519: { z: ['Hausarbeit', 'Budget'] },   // der Haushalt
  n0520: { z: ['Hauswart'] },   // der Hausmeister
  n0522: { z: ['Notizbuch', 'Schulheft'] },   // das Heft
  n0523: { z: ['Zuhause', 'Altenheim', 'Wohnheim'] },   // das Heim
  n0524: { z: ['Zuhause', 'Vaterland', 'Heimatland'] },   // die Heimat
  n0525: { z: ['Sehnsucht'] },   // das Heimweh
  n0526: { z: ['Heizkörper'] },   // die Heizung
  n0528: { g: ['Unterstützung'] },   // die Hilfe
  n0529: { z: ['Oberhemd', 'Bluse'] },   // das Hemd
  n0530: { z: ['Schwierigkeit', 'Aufgabe', 'Problem'] },   // die Herausforderung
  n0531: { z: ['Ofen', 'Kochfeld'] },   // der Herd
  n0532: { z: ['Abstammung', 'Ursprung', 'Heimat'] },   // die Herkunft
  n0534: { g: ['Produzent'], z: ['Fabrik'] },   // der Hersteller
  n0537: { z: ['Tipp', 'Information', 'Notiz', 'Warnung'] },   // der Hinweis
  n0538: { z: ['Wärme', 'Temperatur'] },   // die Hitze
  n0539: { z: ['Freizeitbeschäftigung'] },   // das Hobby
  n0541: { z: ['Trauung', 'Heirat'] },   // die Hochzeit
  n0542: { g: ['Innenhof'], z: ['Hinterhof', 'Bauernhof'] },   // der Hof
  n0543: { g: ['Hof'] },   // der Bauernhof
  n0547: { g: ['Zuhörer'] },   // der Hörer
  n0548: { g: ['Hörer'], z: ['Publikum'] },   // der Zuhörer
  n0549: { z: ['Jeans'] },   // die Hose
  n0551: { z: ['Berg'] },   // der Hügel
  n0552: { z: ['Witz', 'Spaß'] },   // der Humor
  n0555: { z: ['Mütze', 'Kappe'] },   // der Hut
  n0556: { z: ['Häuschen'] },   // die Hütte
  n0557: { g: ['Einfall'], z: ['Gedanke', 'Vorschlag', 'Plan'] },   // die Idee
  n0558: { g: ['Snack'], z: ['Imbissbude', 'Kiosk'] },   // der Imbiss
  n0559: { g: ['Einfuhr'] },   // der Import
  n0561: { z: ['Entzündung'] },   // die Infektion
  n0562: { g: ['Auskunft'], z: ['Nachricht', 'Angabe'] },   // die Information
  n0566: { g: ['Annonce', 'Anzeige'], z: ['Werbung'] },   // das Inserat
  n0567: { z: ['Schule'] },   // das Institut
  n0568: { g: ['Musikinstrument'], z: ['Werkzeug', 'Gerät'] },   // das Instrument
  n0569: { z: ['Anpassung'] },   // die Integration
  n0571: { z: ['Kurs', 'Crashkurs'] },   // der Intensivkurs
  n0573: { z: ['Gespräch', 'Reportage'] },   // das Interview
  n0574: { z: ['Mantel', 'Anorak'] },   // die Jacke
  n0576: { g: ['Reporter'] },   // der Journalist
  n0577: { z: ['Kindheit', 'Jugendliche'] },   // die Jugend
  n0578: { g: ['Teenager'], z: ['Junge'] },   // der Jugendliche
  n0579: { z: ['Mädchen', 'Teenager'] },   // die Jugendliche
  n0581: { z: ['Bub', 'Jugendliche', 'Sohn'] },   // der Junge
  n0582: { z: ['Leitung'] },   // das Kabel
  n0585: { z: ['Schokolade'] },   // der Kakao
  n0586: { z: ['Terminkalender'] },   // der Kalender
  n0588: { g: ['Fotoapparat'] },   // die Kamera
  n0589: { z: ['Streit', 'Krieg', 'Schlägerei'] },   // der Kampf
  n0590: { g: ['Sender'], z: ['Programm'] },   // der Kanal
  n0591: { z: ['Bewerber', 'Teilnehmer'] },   // der Kandidat
  n0592: { z: ['Krug', 'Teekanne'] },   // die Kanne
  n0593: { z: ['Mensa', 'Cafeteria'] },   // die Kantine
  n0594: { z: ['Abschnitt', 'Teil'] },   // das Kapitel
  n0595: { g: ['Möhre'] },   // die Karotte
  n0597: { z: ['Ticket', 'Fahrkarte', 'Postkarte', 'Landkarte'] },   // die Karte
  n0604: { g: ['Kiste'], z: ['Box', 'Schachtel'] },   // der Kasten
  n0606: { z: ['Unglück'] },   // die Katastrophe
  n0607: { z: ['Einkauf'] },   // der Kauf
  n0608: { z: ['Kunde', 'Empfänger'] },   // der Käufer
  n0609: { z: ['Untergeschoss'] },   // der Keller
  n0610: { z: ['Ober', 'Bedienung'] },   // der Kellner
  n0611: { g: ['Wissen'], z: ['Fähigkeiten', 'Erfahrung'] },   // die (Pl.) Kenntnisse
  n0612: { g: ['Nummernschild', 'Autokennzeichen'], z: ['Merkmal'] },   // das Kennzeichen
  n0614: { z: ['Halskette'] },   // die Kette
  n0616: { g: ['Kita'], z: ['Kindertagesstätte'] },   // der Kindergarten
  n0618: { z: ['Filmtheater'] },   // das Kino
  n0619: { z: ['Imbiss'] },   // der Kiosk
  n0621: { g: ['Kasten'], z: ['Box', 'Schachtel'] },   // die Kiste
  n0622: { g: ['Kopfkissen'] },   // das Kissen
  n0623: { z: ['Klassenzimmer', 'Kurs'] },   // die Klasse
  n0624: { z: ['Prüfung', 'Test', 'Klausur', 'Schularbeit'] },   // die Klassenarbeit
  n0627: { g: ['Kleider', 'Klamotten'], z: ['Kleidungsstück'] },   // die Kleidung
  n0628: { g: ['Mausklick'] },   // der Klick
  n0629: { z: ['Wetter'] },   // das Klima
  n0631: { g: ['Türklingel'], z: ['Glocke'] },   // die Klingel
  n0632: { g: ['Krankenhaus'] },   // die Klinik
  n0633: { g: ['Knödel'] },   // der Kloß
  n0634: { z: ['Bar', 'Gaststätte', 'Lokal', 'Wirtschaft'] },   // die Kneipe
  n0637: { g: ['Kloß'] },   // der Knödel
  n0638: { z: ['Taste'] },   // der Knopf
  n0639: { z: ['Küchenchef'] },   // der Koch
  n0642: { g: ['Arbeitskollege'], z: ['Mitarbeiter'] },   // der Kollege
  n0643: { z: ['Kontakt', 'Verständigung'] },   // die Kommunikation
  n0644: { z: ['Lösung', 'Einigung'] },   // der Kompromiss
  n0645: { g: ['Tagung', 'Kongress'], z: ['Sitzung', 'Besprechung', 'Versammlung'] },   // die Konferenz
  n0646: { g: ['Streit', 'Auseinandersetzung'], z: ['Problem'] },   // der Konflikt
  n0648: { z: ['Wettbewerb', 'Konkurrent'] },   // die Konkurrenz
  n0649: { z: ['Botschaft'] },   // das Konsulat
  n0650: { g: ['Verbrauch'] },   // der Konsum
  n0651: { z: ['Kommunikation', 'Verbindung', 'Beziehung'] },   // der Kontakt
  n0652: { g: ['Bankkonto'] },   // das Konto
  n0654: { z: ['Überprüfung', 'Prüfung'] },   // die Kontrolle
  n0656: { z: ['Haupt'] },   // der Kopf
  n0657: { g: ['Fotokopie'], z: ['Abschrift'] },   // die Kopie
  n0658: { g: ['Kopiergerät'], z: ['Drucker'] },   // der Kopierer
  n0659: { z: ['Leib', 'Figur'] },   // der Körper
  n0660: { g: ['Ausgaben'], z: ['Preis', 'Gebühr'] },   // die (Pl.) Kosten
  n0661: { z: ['Anzug', 'Kleid'] },   // das Kostüm
  n0662: { z: ['Stärke', 'Energie', 'Macht'] },   // die Kraft
  n0663: { z: ['Fahrzeug', 'Auto'] },   // das Kraftfahrzeug
  n0665: { g: ['Patient'] },   // der Kranke
  n0666: { g: ['Patientin'] },   // die Kranke
  n0667: { g: ['Klinik'], z: ['Spital'] },   // das Krankenhaus
  n0668: { g: ['Krankenversicherung'], z: ['Versicherung'] },   // die Krankenkasse
  n0669: { g: ['Pfleger'], z: ['Krankenschwester'] },   // der Krankenpfleger
  n0670: { g: ['Krankenpflegerin'], z: ['Schwester', 'Pflegerin'] },   // die Krankenschwester
  n0671: { g: ['Rettungswagen'], z: ['Notarztwagen'] },   // der Krankenwagen
  n0672: { g: ['Erkrankung'] },   // die Krankheit
  n0673: { z: ['Darlehen'] },   // der Kredit
  n0675: { z: ['Ring', 'Runde'] },   // der Kreis
  n0677: { z: ['Kreuz', 'Ecke'] },   // die Kreuzung
  n0678: { z: ['Kampf'] },   // der Krieg
  n0679: { g: ['Kripo'], z: ['Polizei'] },   // die Kriminalpolizei
  n0680: { g: ['Kriminalfilm', 'Kriminalroman'], z: ['Thriller'] },   // der Krimi
  n0682: { z: ['Kommentar', 'Rezension'] },   // die Kritik
  n0684: { z: ['Torte', 'Gebäck'] },   // der Kuchen
  n0685: { g: ['Kuli'], z: ['Stift'] },   // der Kugelschreiber
  n0686: { g: ['Kugelschreiber'], z: ['Stift'] },   // der Kuli
  n0689: { z: ['Käufer'] },   // der Kunde
  n0690: { z: ['Entlassung'] },   // die Kündigung
  n0692: { z: ['Maler'] },   // der Künstler
  n0693: { g: ['Plastik'] },   // der Kunststoff
  n0694: { z: ['Unterricht', 'Lehrgang'] },   // der Kurs
  n0695: { z: ['Lehrer', 'Kurslehrer'] },   // der Kursleiter
  n0696: { g: ['Kursleiterin'], z: ['Lehrerin'] },   // die Kursleiter
  n0699: { z: ['Ufer', 'Strand'] },   // die Küste
  n0700: { g: ['Geschäft'], z: ['Kaufhaus'] },   // der Laden
  n0701: { z: ['Situation', 'Zustand', 'Position', 'Ort'] },   // die Lage
  n0702: { z: ['Lagerraum', 'Camp'] },   // das Lager
  n0704: { z: ['Staat', 'Dorf'] },   // das Land
  n0705: { z: ['Ackerbau'] },   // die Landwirtschaft
  n0706: { z: ['Natur', 'Aussicht', 'Gegend'] },   // die Landschaft
  n0710: { g: ['Krach'], z: ['Geräusch'] },   // der Lärm
  n0711: { g: ['Lastwagen', 'LKW', 'Lastkraftwagen'] },   // der Laster
  n0712: { z: ['Festplatte'] },   // das Laufwerk
  n0713: { z: ['Stimmung'] },   // die Laune
  n0716: { g: ['CV'] },   // der Lebenslauf
  n0717: { z: ['Essen', 'Nahrungsmittel'] },   // die (Pl.) Lebensmittel
  n0719: { g: ['Ausbildung'] },   // die Lehre
  n0720: { g: ['Ausbildungsplatz', 'Ausbildungsstelle'] },   // die Lehrstelle
  n0721: { z: ['Dozent'] },   // der Lehrer
  n0722: { g: ['Auszubildende', 'Azubi'] },   // der Lehrling
  n0723: { z: ['Erfolg'] },   // die Leistung
  n0724: { z: ['Chef', 'Direktor'] },   // der Leiter
  n0725: { z: ['Führung', 'Kabel', 'Rohr', 'Linie'] },   // die Leitung
  n0726: { z: ['Treppe'] },   // die Leiter
  n0727: { g: ['Lernende'], z: ['Schüler', 'Student'] },   // der Lerner
  n0729: { g: ['Menschen'], z: ['Personen'] },   // die (Pl.) Leute
  n0730: { g: ['Enzyklopädie'], z: ['Wörterbuch'] },   // das Lexikon
  n0731: { z: ['Lampe'] },   // das Licht
  n0733: { z: ['Song', 'Musik'] },   // das Lied
  n0734: { z: ['Zustellung'] },   // die Lieferung
  n0735: { g: ['Aufzug', 'Fahrstuhl'] },   // der Lift
  n0736: { g: ['Limo'] },   // die Limonade
  n0737: { z: ['Strecke', 'Strich'] },   // die Linie
  n0743: { g: ['Gehalt'], z: ['Verdienst', 'Einkommen', 'Bezahlung'] },   // der Lohn
  n0744: { g: ['Gaststätte', 'Restaurant'], z: ['Kneipe', 'Bar'] },   // das Lokal
  n0745: { z: ['Antwort', 'Ergebnis'] },   // die Lösung
  n0748: { z: ['Interesse', 'Wunsch'] },   // die Lust
  n0749: { z: ['Tochter'] },   // das Mädchen
  n0750: { g: ['Zeitschrift'], z: ['Illustrierte'] },   // das Magazin
  n0751: { z: ['Bauch'] },   // der Magen
  n0752: { z: ['Essen', 'Gericht'] },   // die Mahlzeit
  n0753: { z: ['Erinnerung', 'Warnung'] },   // die Mahnung
  n0755: { z: ['Künstler', 'Anstreicher'] },   // der Maler
  n0756: { z: ['Fehler', 'Defekt', 'Knappheit'] },   // der Mangel
  n0757: { z: ['Ehemann', 'Herr'] },   // der Mann
  n0758: { g: ['Team'], z: ['Gruppe'] },   // die Mannschaft
  n0760: { z: ['Ordner', 'Hefter', 'Aktentasche'] },   // die Mappe
  n0761: { z: ['Geschichte'] },   // das Märchen
  n0763: { z: ['Briefmarke'] },   // die Marke
  n0764: { g: ['Wochenmarkt'] },   // der Markt
  n0765: { g: ['Konfitüre'] },   // die Marmelade
  n0766: { z: ['Gerät', 'Flugzeug'] },   // die Maschine
  n0767: { z: ['Stoff'] },   // das Material
  n0768: { z: ['Wand'] },   // die Mauer
  n0769: { z: ['Handwerker', 'Techniker'] },   // der Mechaniker
  n0770: { z: ['Presse'] },   // die (Pl.) Medien
  n0771: { g: ['Medizin', 'Mittel'], z: ['Tablette', 'Pille'] },   // das Medikament
  n0772: { g: ['Medikament'], z: ['Mittel'] },   // die Medizin
  n0773: { z: ['See', 'Ozean'] },   // das Meer
  n0777: { g: ['Ansicht'], z: ['Standpunkt', 'Idee', 'Gedanke'] },   // die Meinung
  n0779: { g: ['Nachricht'], z: ['Mitteilung', 'Bericht', 'Neuigkeit'] },   // die Meldung
  n0780: { z: ['Anzahl', 'Masse'] },   // die Menge
  n0781: { z: ['Kantine'] },   // die Mensa
  n0782: { z: ['Person', 'Leute'] },   // der Mensch
  n0783: { z: ['Speisekarte'] },   // das Menü
  n0784: { z: ['Ausstellung'] },   // die Messe
  n0787: { z: ['Verfahren', 'Weg'] },   // die Methode
  n0788: { z: ['Großstadt'] },   // die Metropole
  n0789: { g: ['Fleischer'] },   // der Metzger
  n0792: { g: ['Einwanderer'] },   // der Migrant
  n0793: { z: ['Einwanderung', 'Auswanderung'] },   // die Migration
  n0796: { z: ['Sprudel', 'Wasser'] },   // das Mineralwasser
  n0797: { g: ['Angestellte'], z: ['Arbeitnehmer', 'Kollege', 'Beschäftigte'] },   // der Mitarbeiter
  n0799: { z: ['Zentrum'] },   // die Mitte
  n0800: { g: ['Medikament', 'Medizin'] },   // das Mittel
  n0802: { g: ['Mailbox', 'Anrufbeantworter'] },   // die Mobilbox
  n0804: { g: ['Handy'], z: ['Smartphone', 'Telefon'] },   // das Mobiltelefon
  n0806: { z: ['Typ'] },   // das Modell
  n0807: { z: ['Gelegenheit', 'Chance'] },   // die Möglichkeit
  n0808: { g: ['Augenblick'], z: ['Sekunde', 'Minute'] },   // der Moment
  n0810: { g: ['Bildschirm'] },   // der Monitor
  n0813: { z: ['Anstrengung', 'Bemühung', 'Aufwand'] },   // die Mühe
  n0814: { g: ['Abfall'] },   // der Müll
  n0815: { z: ['Müllwagen'] },   // die Müllabfuhr
  n0816: { z: ['Mülleimer', 'Abfalleimer'] },   // die Mülltonne
  n0818: { g: ['Geldstück'], z: ['Kleingeld'] },   // die Münze
  n0825: { g: ['Courage'] },   // der Mut
  n0826: { g: ['Mama'] },   // die Mutter
  n0829: { z: ['Bedarf', 'Forderung'] },   // die Nachfrage
  n0830: { z: ['Unterricht', 'Privatunterricht'] },   // die Nachhilfe
  n0831: { z: ['Neuigkeit', 'Meldung', 'Mitteilung', 'Botschaft'] },   // die Nachricht
  n0832: { g: ['Nachtisch', 'Dessert'], z: ['Süßigkeit'] },   // die Nachspeise
  n0834: { z: ['Baby', 'Kind'] },   // der Nachwuchs
  n0837: { z: ['Umgebung'] },   // die Nähe
  n0838: { g: ['Lebensmittel'], z: ['Nahrung', 'Essen'] },   // das Nahrungsmittel
  n0839: { z: ['Vorname', 'Nachname'] },   // der Name
  n0840: { g: ['Nachname'], z: ['Name'] },   // der Familienname
  n0841: { z: ['Name'] },   // der Vorname
  n0847: { z: ['Netzwerk'] },   // das Netz
  n0848: { z: ['Netz'] },   // das Netzwerk
  n0849: { g: ['Nachricht'], z: ['Meldung', 'Information'] },   // die Neuigkeit
  n0852: { z: ['Ambulanz', 'Notdienst'] },   // die Notaufnahme
  n0857: { z: ['Zettel'] },   // die Notiz
  n0858: { g: ['Pasta'], z: ['Spaghetti'] },   // die Nudel
  n0859: { z: ['Zahl', 'Telefonnummer'] },   // die Nummer
  n0860: { g: ['Kellner'] },   // der Ober
  n0861: { z: ['Frucht'] },   // das Obst
  n0865: { g: ['Großmutter'] },   // die Oma
  n0867: { g: ['Großvater'] },   // der Opa
  n0869: { g: ['OP'] },   // die Operation
  n0871: { g: ['Apfelsine'] },   // die Orange
  n0873: { z: ['Mappe'] },   // der Ordner
  n0875: { z: ['Verein', 'Verband'] },   // die Organisation
  n0877: { z: ['Platz', 'Stelle', 'Stadt'] },   // der Ort
  n0879: { z: ['Wohnsitz', 'Adresse'] },   // der Wohnort
  n0882: { z: ['Päckchen'] },   // das Paket
  n0883: { z: ['Defekt', 'Störung'] },   // die Panne
  n0884: { z: ['Blatt'] },   // das Papier
  n0887: { z: ['Ehemann', 'Freund', 'Lebensgefährte'] },   // der Partner
  n0888: { g: ['Feier', 'Fest'] },   // die Party
  n0889: { g: ['Reisepass'], z: ['Ausweis'] },   // der Pass
  n0890: { g: ['Fahrgast'], z: ['Fluggast', 'Reisende'] },   // der Passagier
  n0891: { z: ['Kranke'] },   // der Patient
  n0893: { z: ['Unglück'] },   // das Pech
  n0894: { z: ['Rente'] },   // die Pension
  n0895: { z: ['Mensch'] },   // die Person
  n0896: { z: ['Daten', 'Angaben'] },   // die (Pl.) Personalien
  n0897: { z: ['Mitarbeiter', 'Angestellte'] },   // das Personal
  n0902: { g: ['Krankenpfleger'], z: ['Betreuer'] },   // der Pfleger
  n0903: { g: ['Verpflichtung'], z: ['Aufgabe'] },   // die Pflicht
  n0906: { g: ['Tablette'], z: ['Medikament'] },   // die Pille
  n0909: { g: ['Poster'] },   // das Plakat
  n0910: { z: ['Vorhaben', 'Stadtplan'] },   // der Plan
  n0911: { z: ['Plan'] },   // die Planung
  n0912: { g: ['Kunststoff'] },   // das Plastik
  n0913: { z: ['Ort', 'Stelle', 'Raum'] },   // der Platz
  n0917: { z: ['Polizei'] },   // der Polizist
  n0918: { g: ['Pommes'] },   // die (Pl.) Pommes frites
  n0925: { g: ['Vortrag', 'Referat'] },   // die Präsentation
  n0928: { z: ['Auszeichnung', 'Kosten'] },   // der Preis
  n0930: { z: ['Schwierigkeit'] },   // das Problem
  n0931: { g: ['Ware', 'Erzeugnis'], z: ['Artikel'] },   // das Produkt
  n0932: { g: ['Herstellung'] },   // die Produktion
  n0934: { z: ['Experte', 'Fachmann'] },   // der Profi
  n0938: { g: ['Broschüre'], z: ['Katalog'] },   // der Prospekt
  n0939: { z: ['Demonstration'] },   // der Protest
  n0940: { z: ['Verfahren', 'Ablauf'] },   // der Prozess
  n0941: { g: ['Test', 'Examen'], z: ['Klausur', 'Klassenarbeit'] },   // die Prüfung
  n0942: { g: ['Zuschauer'] },   // das Publikum
  n0943: { g: ['Pulli'] },   // der Pullover
  n0946: { z: ['Ausbildung', 'Fähigkeit'] },   // die Qualifikation
  n0948: { g: ['Beleg', 'Kassenbon'], z: ['Rechnung', 'Bon'] },   // die Quittung
  n0949: { z: ['Rätsel'] },   // das Quiz
  n0950: { g: ['Ermäßigung'], z: ['Nachlass', 'Sonderangebot'] },   // der Rabatt
  n0951: { g: ['Fahrrad'] },   // das Rad
  n0952: { z: ['Reifen'] },   // das Rad
  n0955: { z: ['Seite'] },   // der Rand
  n0956: { z: ['Gras', 'Wiese'] },   // der Rasen
  n0957: { g: ['Ratschlag', 'Tipp'], z: ['Hinweis', 'Empfehlung'] },   // der Rat
  n0958: { z: ['Quiz'] },   // das Rätsel
  n0961: { g: ['Zimmer'], z: ['Platz', 'Saal'] },   // der Raum
  n0963: { g: ['Wirklichkeit'], z: ['Wahrheit'] },   // die Realität
  n0964: { z: ['Forschung', 'Studie'] },   // die Recherche
  n0965: { g: ['Computer', 'PC'], z: ['Laptop'] },   // der Rechner
  n0966: { z: ['Quittung'] },   // die Rechnung
  n0968: { z: ['Vortrag', 'Gespräch'] },   // die Rede
  n0969: { g: ['Vortrag', 'Präsentation'] },   // das Referat
  n0972: { z: ['Vorschrift', 'Gesetz'] },   // die Regel
  n0974: { z: ['Gebiet', 'Gegend'] },   // die Region
  n0976: { z: ['Reihenfolge', 'Schlange'] },   // die Reihe
  n0977: { z: ['Reihe', 'Ordnung'] },   // die Reihenfolge
  n0978: { z: ['Wäscherei', 'Putzen'] },   // die Reinigung
  n0980: { z: ['Fahrt', 'Urlaub'] },   // die Reise
  n0982: { g: ['Werbung'], z: ['Anzeige'] },   // die Reklame
  n0985: { z: ['Pension'] },   // die Rente
  n0988: { z: ['Bericht', 'Dokumentation'] },   // die Reportage
  n0989: { z: ['Journalist'] },   // der Reporter
  n0990: { g: ['Buchung'] },   // die Reservierung
  n0991: { z: ['Achtung'] },   // der Respekt
  n0993: { g: ['Gaststätte', 'Lokal'], z: ['Gasthaus'] },   // das Restaurant
  n0994: { z: ['Kochrezept'] },   // das Rezept
  n0995: { g: ['Empfang'], z: ['Anmeldung'] },   // die Rezeption
  n1000: { z: ['Gefahr'] },   // das Risiko
  n1003: { z: ['Buch'] },   // der Roman
  n1006: { z: ['Rückreise', 'Rückfahrt', 'Heimkehr'] },   // die Rückkehr
  n1008: { z: ['Respekt'] },   // die Rücksicht
  n1009: { g: ['Telefonnummer'], z: ['Nummer'] },   // die Rufnummer
  n1010: { g: ['Stille'] },   // die Ruhe
  n1011: { z: ['Tour'] },   // die Runde
  n1012: { g: ['Tour'], z: ['Stadtrundfahrt', 'Ausflug'] },   // die Rundfahrt
  n1013: { z: ['Halle', 'Raum'] },   // der Saal
  n1014: { g: ['Ding'], z: ['Gegenstand', 'Zeug', 'Angelegenheit'] },   // die Sache
  n1019: { z: ['Creme'] },   // die Salbe
  n1025: { z: ['Packung', 'Karton'] },   // die Schachtel
  n1026: { z: ['Verlust'] },   // der Schaden
  n1031: { z: ['Stück', 'Glas', 'Fenster'] },   // die Scheibe
  n1032: { z: ['Trennung'] },   // die Scheidung
  n1033: { g: ['Geldschein', 'Banknote'], z: ['Bescheinigung'] },   // der Schein
  n1036: { z: ['Tafel', 'Etikett'] },   // das Schild
  n1038: { g: ['Regenschirm'] },   // der Schirm
  n1040: { z: ['Reihe'] },   // die Schlange
  n1041: { z: ['Burg', 'Palast'] },   // das Schloss
  n1042: { g: ['Ende'] },   // der Schluss
  n1045: { g: ['Schmerztablette'], z: ['Medikament', 'Tablette'] },   // das Schmerzmittel
  n1047: { g: ['Dreck'], z: ['Staub'] },   // der Schmutz
  n1050: { z: ['Erkältung'] },   // der Schnupfen
  n1052: { z: ['Angst'] },   // der Schreck
  n1053: { g: ['Brief'] },   // das Schreiben
  n1054: { g: ['Handschrift'] },   // die Schrift
  n1055: { g: ['Autor'] },   // der Schriftsteller
  n1060: { z: ['Unterricht'] },   // die Schule
  n1063: { g: ['Schale'] },   // die Schüssel
  n1066: { z: ['Krankenschwester'] },   // die Schwester
  n1067: { z: ['Problem', 'Herausforderung'] },   // die Schwierigkeit
  n1068: { z: ['Hallenbad', 'Freibad', 'Schwimmbecken'] },   // das Schwimmbad
  n1070: { g: ['Meer'] },   // die See
  n1076: { z: ['Halbjahr'] },   // das Semester
  n1077: { z: ['Kurs', 'Vorlesung'] },   // das Seminar
  n1078: { g: ['Kanal'], z: ['Programm'] },   // der Sender
  n1079: { g: ['Programm'] },   // die Sendung
  n1080: { z: ['Rentner'] },   // die (Pl.) Senioren
  n1082: { z: ['Dienst', 'Dienstleistung', 'Bedienung'] },   // der Service
  n1084: { z: ['Schutz'] },   // die Sicherheit
  n1085: { z: ['Gewinn'] },   // der Sieg
  n1086: { g: ['Gewinner'], z: ['Meister'] },   // der Sieger
  n1087: { z: ['Bedeutung', 'Zweck'] },   // der Sinn
  n1088: { g: ['Lage'], z: ['Zustand', 'Fall'] },   // die Situation
  n1089: { g: ['Sitzplatz'], z: ['Platz', 'Sessel'] },   // der Sitz
  n1091: { g: ['Strumpf'] },   // die Socke
  n1092: { g: ['Couch'] },   // das Sofa
  n1094: { g: ['Angebot'], z: ['Rabatt', 'Aktion'] },   // das Sonderangebot
  n1096: { z: ['Angst'] },   // die Sorge
  n1098: { g: ['Andenken'], z: ['Geschenk'] },   // das Souvenir
  n1100: { z: ['Freude', 'Vergnügen'] },   // der Spaß
  n1101: { z: ['Wanderung'] },   // der Spaziergang
  n1102: { g: ['Karte'], z: ['Menü'] },   // die Speisekarte
  n1104: { g: ['Experte', 'Fachmann'], z: ['Facharzt'] },   // der Spezialist
  n1106: { z: ['Match'] },   // das Spiel
  n1117: { g: ['Sprechzeit'] },   // die Sprechstunde
  n1118: { z: ['Impfung', 'Nadel'] },   // die Spritze
  n1119: { g: ['Fahrspur'] },   // die Spur
  n1121: { z: ['Großstadt', 'Ort'] },   // die Stadt
  n1122: { g: ['Stadtkarte'], z: ['Karte', 'Landkarte'] },   // der Stadtplan
  n1123: { z: ['Meinung', 'Ansicht', 'Perspektive'] },   // der Standpunkt
  n1124: { z: ['Berühmtheit'] },   // der Star
  n1125: { g: ['Beginn', 'Anfang'], z: ['Abflug'] },   // der Start
  n1126: { g: ['Haltestelle'], z: ['Bahnhof', 'Abteilung'] },   // die Station
  n1133: { g: ['Arbeitsplatz', 'Job'], z: ['Ort', 'Platz'] },   // die Stelle
  n1137: { g: ['Flugbegleiter'] },   // der Steward
  n1138: { g: ['Flugbegleiterin'] },   // die Stewardess
  n1139: { z: ['Kugelschreiber', 'Kuli', 'Bleistift'] },   // der Stift
  n1140: { z: ['Art'] },   // der Stil
  n1142: { z: ['Klang', 'Ton'] },   // die Stimme
  n1143: { g: ['Atmosphäre'], z: ['Laune'] },   // die Stimmung
  n1144: { g: ['Etage', 'Stock'], z: ['Geschoss'] },   // das Stockwerk
  n1145: { z: ['Material', 'Thema', 'Substanz'] },   // der Stoff
  n1146: { z: ['Panne', 'Defekt'] },   // die Störung
  n1147: { z: ['Geldstrafe', 'Bußgeld'] },   // die Strafe
  n1149: { z: ['Küste'] },   // der Strand
  n1150: { z: ['Weg', 'Gasse'] },   // die Straße
  n1152: { z: ['Weg', 'Entfernung', 'Distanz'] },   // die Strecke
  n1155: { z: ['Diskussion', 'Konflikt', 'Auseinandersetzung'] },   // der Streit
  n1157: { g: ['Elektrizität'] },   // der Strom
  n1158: { g: ['Socke'] },   // der Strumpf
  n1159: { z: ['Teil', 'Scheibe'] },   // das Stück
  n1160: { z: ['Untersuchung', 'Forschung'] },   // die Studie
  n1161: { g: ['Studierende'] },   // der Student
  n1162: { g: ['Student'] },   // der Studierende
  n1163: { g: ['Studentin'] },   // die Studierende
  n1165: { z: ['Atelier'] },   // das Studio
  n1166: { z: ['Niveau', 'Treppe'] },   // die Stufe
  n1168: { z: ['Uhr', 'Unterrichtsstunde'] },   // die Stunde
  n1169: { z: ['Gewitter', 'Wind'] },   // der Sturm
  n1170: { g: ['Abhängigkeit'] },   // die Sucht
  n1171: { z: ['Droge'] },   // das Suchtmittel
  n1172: { z: ['Betrag'] },   // die Summe
  n1175: { z: ['Zeichen'] },   // das Symbol
  n1178: { z: ['Liste'] },   // die Tabelle
  n1179: { g: ['Pille'], z: ['Medikament'] },   // die Tablette
  n1181: { z: ['Tagesplan'] },   // der Tagesablauf
  n1183: { g: ['Begabung'], z: ['Fähigkeit'] },   // das Talent
  n1187: { z: ['Handtasche'] },   // die Tasche
  n1190: { z: ['Becher'] },   // die Tasse
  n1192: { g: ['Knopf'] },   // die Taste
  n1193: { z: ['Handlung', 'Verbrechen', 'Aktion'] },   // die Tat
  n1194: { z: ['Verbrecher'] },   // der Täter
  n1195: { z: ['Arbeit', 'Beschäftigung', 'Aktivität'] },   // die Tätigkeit
  n1196: { g: ['Fakt'], z: ['Wahrheit'] },   // die Tatsache
  n1197: { z: ['Technologie'] },   // die Technik
  n1198: { z: ['Technik'] },   // die Technologie
  n1200: { z: ['Stück'] },   // das Teil
  n1201: { z: ['Abschnitt', 'Stück'] },   // der Teil
  n1202: { z: ['Halbtagsarbeit'] },   // die Teilzeit
  n1207: { z: ['Wärme'] },   // die Temperatur
  n1208: { g: ['Geschwindigkeit'] },   // das Tempo
  n1211: { z: ['Verabredung'] },   // der Termin
  n1212: { g: ['Kalender'] },   // der Terminkalender
  n1214: { g: ['Prüfung'], z: ['Klassenarbeit', 'Klausur'] },   // der Test
  n1219: { g: ['Behandlung'] },   // die Therapie
  n1220: { g: ['Karte', 'Eintrittskarte'], z: ['Fahrkarte', 'Fahrschein'] },   // das Ticket
  n1223: { g: ['Zoo'] },   // der Tierpark
  n1224: { g: ['Rat', 'Ratschlag'], z: ['Hinweis', 'Empfehlung'] },   // der Tipp
  n1226: { z: ['Name', 'Überschrift'] },   // der Titel
  n1231: { g: ['Kochtopf'] },   // der Topf
  n1232: { z: ['Tür'] },   // das Tor
  n1233: { z: ['Kuchen'] },   // die Torte
  n1234: { z: ['Leiche'] },   // der Tote
  n1237: { z: ['Urlauber', 'Reisende'] },   // der Tourist
  n1238: { z: ['Brauch', 'Sitte'] },   // die Tradition
  n1239: { g: ['Coach'] },   // der Trainer
  n1240: { z: ['Übung'] },   // das Training
  n1242: { z: ['Lieferung'] },   // der Transport
  n1245: { z: ['Scheidung', 'Abschied'] },   // die Trennung
  n1246: { z: ['Stufe'] },   // die Treppe
  n1247: { z: ['Treppe'] },   // das Treppenhaus
  n1251: { z: ['Schal', 'Decke'] },   // das Tuch
  n1252: { z: ['Tor'] },   // die Tür
  n1254: { g: ['Plastiktüte'], z: ['Beutel', 'Tasche'] },   // die Tüte
  n1255: { g: ['Kerl'], z: ['Mann'] },   // der Typ
  n1257: { z: ['Aufgabe', 'Training'] },   // die Übung
  n1258: { z: ['Unterkunft', 'Aufenthalt'] },   // die Übernachtung
  n1260: { g: ['Titel'], z: ['Schlagzeile'] },   // die Überschrift
  n1261: { z: ['Dolmetscher'] },   // der Übersetzer
  n1265: { z: ['Meinung', 'Ansicht', 'Glaube'] },   // die Überzeugung
  n1266: { z: ['Küste', 'Strand'] },   // das Ufer
  n1267: { z: ['Stunde'] },   // die Uhr
  n1268: { g: ['Befragung'] },   // die Umfrage
  n1269: { z: ['Nähe', 'Gegend', 'Umwelt'] },   // die Umgebung
  n1270: { z: ['Umweg'] },   // die Umleitung
  n1271: { z: ['Austausch', 'Tausch', 'Rückgabe'] },   // der Umtausch
  n1272: { z: ['Natur', 'Umgebung'] },   // die Umwelt
  n1273: { z: ['Naturschutz'] },   // der Umweltschutz
  n1276: { z: ['Unglück'] },   // der Unfall
  n1277: { z: ['Unfall', 'Katastrophe', 'Pech'] },   // das Unglück
  n1279: { g: ['Uni'], z: ['Hochschule'] },   // die Universität
  n1280: { z: ['Gespräch', 'Spaß'] },   // die Unterhaltung
  n1281: { z: ['Wohnung', 'Quartier'] },   // die Unterkunft
  n1282: { g: ['Dokumente', 'Papiere'] },   // die (Pl.) Unterlagen
  n1283: { z: ['Geschäftsmann'] },   // der Unternehmer
  n1284: { z: ['Stunde', 'Kurs', 'Fach'] },   // der Unterricht
  n1286: { z: ['Unterzeichnung'] },   // die Unterschrift
  n1287: { g: ['Hilfe'], z: ['Förderung'] },   // die Unterstützung
  n1289: { z: ['Zertifikat', 'Dokument', 'Bescheinigung', 'Zeugnis'] },   // die Urkunde
  n1290: { z: ['Ferien'] },   // der Urlaub
  n1291: { g: ['Grund'] },   // die Ursache
  n1292: { z: ['Entscheidung', 'Beschluss', 'Meinung'] },   // das Urteil
  n1295: { g: ['Treffen'], z: ['Termin', 'Date'] },   // die Verabredung
  n1297: { g: ['Event'], z: ['Aktivität', 'Fest'] },   // die Veranstaltung
  n1301: { g: ['Kriminelle'], z: ['Täter'] },   // der Verbrecher
  n1302: { z: ['Zweifel', 'Vermutung'] },   // der Verdacht
  n1303: { g: ['Klub', 'Club'], z: ['Verband'] },   // der Verein
  n1306: { g: ['Spaß', 'Freude'] },   // das Vergnügen
  n1307: { g: ['Benehmen'], z: ['Verhaltensweise'] },   // das Verhalten
  n1308: { g: ['Beziehung'] },   // das Verhältnis
  n1309: { z: ['Händler'] },   // der Verkäufer
  n1311: { g: ['Transportmittel'], z: ['Fahrzeug'] },   // das Verkehrsmittel
  n1313: { z: ['Wunde'] },   // die Verletzung
  n1316: { z: ['Hausbesitzer', 'Eigentümer'] },   // der Vermieter
  n1319: { z: ['Sitzung', 'Treffen', 'Besprechung'] },   // die Versammlung
  n1320: { g: ['Versicherungskarte', 'Gesundheitskarte'] },   // die Versichertenkarte
  n1324: { z: ['Experiment', 'Test'] },   // der Versuch
  n1327: { z: ['Vertretung', 'Stellvertreter'] },   // der Vertreter
  n1328: { z: ['Vertreter', 'Ersatz'] },   // die Vertretung
  n1329: { z: ['Leitung', 'Management'] },   // die Verwaltung
  n1330: { g: ['Angehörige'] },   // der Verwandte
  n1331: { g: ['Angehörige'] },   // die Verwandte
  n1333: { g: ['Stadtviertel', 'Stadtteil'], z: ['Bezirk'] },   // das Viertel
  n1338: { z: ['Vollzeitstelle'] },   // die Vollzeit
  n1339: { g: ['Bedingung'] },   // die Voraussetzung
  n1343: { z: ['Empfehlung', 'Rat', 'Idee'] },   // der Vorschlag
  n1344: { g: ['Regel'], z: ['Gesetz'] },   // die Vorschrift
  n1345: { g: ['Achtung'], z: ['Aufmerksamkeit'] },   // die Vorsicht
  n1346: { z: ['Aufführung', 'Show', 'Fantasie', 'Idee'] },   // die Vorstellung
  n1347: { g: ['Bewerbungsgespräch'], z: ['Interview'] },   // das Vorstellungsgespräch
  n1349: { g: ['Präsentation', 'Referat'], z: ['Rede'] },   // der Vortrag
  n1351: { z: ['Kritik', 'Beschuldigung'] },   // der Vorwurf
  n1352: { g: ['Auto'], z: ['Fahrzeug', 'Waggon'] },   // der Wagen
  n1353: { z: ['Auswahl'] },   // die Wahl
  n1354: { z: ['Tatsache'] },   // die Wahrheit
  n1356: { z: ['Mauer'] },   // die Wand
  n1357: { g: ['Wandertour'], z: ['Spaziergang'] },   // die Wanderung
  n1358: { g: ['Produkt'], z: ['Artikel'] },   // die Ware
  n1359: { z: ['Hitze', 'Temperatur'] },   // die Wärme
  n1360: { z: ['Kleidung'] },   // die Wäsche
  n1361: { z: ['Waschpulver'] },   // das Waschmittel
  n1364: { z: ['Straße'] },   // der Weg
  n1366: { g: ['Fortbildung'], z: ['Ausbildung', 'Kurs'] },   // die Weiterbildung
  n1367: { z: ['Erde'] },   // die Welt
  n1368: { g: ['Reklame'] },   // die Werbung
  n1369: { g: ['Fabrik'], z: ['Kunstwerk', 'Firma'] },   // das Werk
  n1370: { z: ['Atelier'] },   // die Werkstatt
  n1371: { z: ['Gerät'] },   // das Werkzeug
  n1373: { g: ['Wettkampf'], z: ['Konkurrenz'] },   // der Wettbewerb
  n1375: { g: ['Wettervorhersage'] },   // der Wetterbericht
  n1376: { g: ['Wetterbericht'] },   // die Wettervorhersage
  n1378: { z: ['Rasen', 'Feld'] },   // die Wiese
  n1379: { z: ['Sturm'] },   // der Wind
  n1380: { g: ['Effekt'], z: ['Einfluss', 'Auswirkung'] },   // die Wirkung
  n1381: { g: ['Realität'], z: ['Wahrheit'] },   // die Wirklichkeit
  n1382: { z: ['Gastwirt', 'Besitzer'] },   // der Wirt
  n1383: { g: ['Ökonomie'] },   // die Wirtschaft
  n1384: { g: ['Kenntnisse'], z: ['Information'] },   // das Wissen
  n1386: { g: ['Forscher'] },   // der Wissenschaftler
  n1387: { g: ['Scherz'], z: ['Spaß'] },   // der Witz
  n1389: { z: ['Wohnort', 'Adresse'] },   // der Wohnsitz
  n1390: { z: ['Haus', 'Apartment'] },   // die Wohnung
  n1396: { z: ['Lexikon'] },   // das Wörterbuch
  n1397: { z: ['Verletzung'] },   // die Wunde
  n1399: { z: ['Bitte', 'Lust'] },   // der Wunsch
  n1400: { z: ['Würstchen', 'Salami'] },   // die Wurst
  n1401: { z: ['Nummer', 'Anzahl', 'Ziffer'] },   // die Zahl
  n1402: { g: ['Zahl'], z: ['Menge'] },   // die Anzahl
  n1403: { g: ['Bezahlung'] },   // die Zahlung
  n1405: { g: ['Zahnpasta'] },   // die Zahncreme
  n1407: { g: ['Signal'], z: ['Symbol'] },   // das Zeichen
  n1408: { g: ['Verkehrsschild'], z: ['Schild'] },   // das Verkehrszeichen
  n1409: { z: ['Bild', 'Skizze'] },   // die Zeichnung
  n1412: { g: ['Moment', 'Augenblick'], z: ['Zeit', 'Termin'] },   // der Zeitpunkt
  n1413: { g: ['Magazin', 'Illustrierte'] },   // die Zeitschrift
  n1416: { g: ['Stadtzentrum', 'Innenstadt', 'Stadtmitte'], z: ['Mitte'] },   // das Zentrum
  n1417: { z: ['Zeugnis', 'Bescheinigung', 'Urkunde'] },   // das Zertifikat
  n1418: { z: ['Notiz', 'Papier', 'Blatt'] },   // der Zettel
  n1419: { g: ['Sachen'], z: ['Dinge'] },   // das Zeug
  n1421: { z: ['Zertifikat', 'Bescheinigung'] },   // das Zeugnis
  n1422: { z: ['Zweck'] },   // das Ziel
  n1424: { g: ['Raum'] },   // das Zimmer
  n1429: { g: ['Bereich'], z: ['Gebiet'] },   // die Zone
  n1430: { g: ['Tierpark', 'Tiergarten'] },   // der Zoo
  n1433: { z: ['Eingang', 'Zutritt', 'Eintritt'] },   // der Zugang
  n1434: { g: ['Bahn'] },   // der Zug
  n1435: { z: ['Heim', 'Haus', 'Heimat'] },   // das Zuhause
  n1438: { z: ['Kooperation', 'Teamarbeit'] },   // die Zusammenarbeit
  n1439: { z: ['Verbindung', 'Beziehung', 'Kontext'] },   // der Zusammenhang
  n1440: { g: ['Publikum'], z: ['Besucher'] },   // der Zuschauer
  n1441: { z: ['Aufpreis'] },   // der Zuschlag
  n1442: { z: ['Situation', 'Lage'] },   // der Zustand
  n1443: { g: ['Einwilligung'], z: ['Bestätigung', 'Erlaubnis', 'Genehmigung'] },   // die Zustimmung
  n1445: { z: ['Ziel', 'Sinn', 'Absicht'] },   // der Zweck
  n1446: { z: ['Verdacht'] },   // der Zweifel
  x1448: { z: ['Partnerin'] },   // die Freundin
  x1450: { g: ['Mitarbeiterin'] },   // die Kollegin
  x1451: { g: ['Vorgesetzte'], z: ['Leiterin'] },   // die Chefin
  x1452: { g: ['Bedienung'] },   // die Kellnerin
  x1453: { g: ['Studierende'] },   // die Studentin
  x1456: { g: ['Rechner', 'PC'] },   // der Computer
  x1457: { g: ['Kennwort'], z: ['Code'] },   // das Passwort
  x1461: { g: ['Mail'], z: ['Nachricht'] },   // die E-Mail
  x1462: { g: ['Nummer', 'Rufnummer'] },   // die Telefonnummer
  x1463: { g: ['Verabredung'], z: ['Versammlung', 'Besprechung'] },   // das Treffen
  x1464: { g: ['Universität'], z: ['Hochschule'] },   // die Uni
  x1465: { z: ['Urlaub'] },   // die (Pl.) Ferien
  x1475: { z: ['Vormittag'] },   // der Morgen
  x1478: { g: ['Frühling'] },   // das Frühjahr
  x1479: { z: ['Ausdruck', 'Angabe', 'Behauptung'] },   // die Aussage
  x1481: { g: ['Geldbeutel', 'Brieftasche', 'Geldbörse'] },   // das Portemonnaie
  x1482: { z: ['Bundespräsident'] },   // der Präsident
  x1483: { z: ['Professor', 'Lehrer'] },   // der Dozent
  x1484: { g: ['Mitstudent'], z: ['Studienkollege', 'Klassenkamerad'] },   // der Kommilitone
  x1485: { z: ['Mitarbeiter', 'Helfer'] },   // der Assistent
  x1501: { z: ['Freundeskreis', 'Gruppe'] },   // die Clique
  x1503: { z: ['Hoffnung'] },   // die Erwartung
  x1504: { z: ['Aussage'] },   // die Behauptung
  x1505: { g: ['Ehemann', 'Mann'], z: ['Ehepartner'] },   // der Ehegatte
  x1506: { g: ['Ehefrau', 'Frau'], z: ['Ehepartnerin'] },   // die Ehegattin
  x1507: { z: ['Gegner'] },   // der Feind
  x1508: { z: ['Gegnerin'] },   // die Feindin
  x1516: { z: ['Fliege'] },   // die Mücke
  x1518: { z: ['Krähe'] },   // der Rabe
  x1521: { z: ['Präsens'] },   // die Gegenwart
  x1522: { z: ['Aufmerksamkeit'] },   // die Konzentration
  x1523: { z: ['Verstand'] },   // das Gehirn
  x1524: { z: ['Seele', 'Gespenst', 'Verstand'] },   // der Geist
  x1529: { z: ['Genesung', 'Besserung'] },   // die Heilung
  x1534: { z: ['Pantoffel'] },   // der Hausschuh
  x1535: { g: ['Pyjama'] },   // der Schlafanzug
  x1536: { g: ['Zahncreme'] },   // die Zahnpasta
  x1539: { g: ['Ton'], z: ['Stimme', 'Geräusch'] },   // der Klang
  x1542: { g: ['Wissenschaftlerin'] },   // die Forscherin
  x1543: { g: ['Begräbnis', 'Bestattung'], z: ['Trauerfeier'] },   // die Beerdigung
  x1544: { z: ['Sprecher', 'Ansager'] },   // der Moderator
  x1546: { z: ['Land', 'Regierung'] },   // der Staat
  x1548: { z: ['Gerechtigkeit'] },   // die Fairness
  x1549: { z: ['Offenheit'] },   // die Ehrlichkeit
  x1550: { z: ['Fairness', 'Gleichberechtigung'] },   // die Gerechtigkeit
  x1551: { g: ['Gleichstellung'], z: ['Gleichheit'] },   // die Gleichberechtigung
  x1552: { z: ['Hilfe', 'Solidarität', 'Unterstützung'] },   // die Hilfsbereitschaft
  x1553: { z: ['Mut'] },   // die Zivilcourage
  x1554: { z: ['Zusammenhalt', 'Hilfsbereitschaft'] },   // die Solidarität
  x1555: { z: ['Ehre'] },   // die Würde
  x1556: { z: ['Ausbildung', 'Erziehung'] },   // die Bildung
  x1559: { z: ['Beziehung', 'Verhältnis', 'Kontakt'] },   // der Umgang
  x1560: { z: ['Bedarf', 'Wunsch'] },   // das Bedürfnis
  x1561: { z: ['Notfall', 'Armut'] },   // die Not
  x1562: { z: ['Freiwilligenarbeit'] },   // das Ehrenamt
  x1564: { g: ['Überschwemmung'], z: ['Flut'] },   // das Hochwasser
  x1568: { g: ['Plan'], z: ['Absicht', 'Projekt'] },   // das Vorhaben
  x1570: { g: ['Meldeamt', 'Einwohneramt'], z: ['Bürgeramt', 'Bürgerbüro'] },   // das Einwohnermeldeamt
  x1571: { z: ['Frage', 'Antrag'] },   // die Anfrage
  x1572: { z: ['Übersetzer'] },   // der Dolmetscher
  x1576: { z: ['Parlament'] },   // der Bundestag
  x1577: { g: ['Kanzler'] },   // der Bundeskanzler
  x1581: { g: ['Mitgliedstaat', 'Mitgliedsland'] },   // der Mitgliedsstaat
  x1583: { z: ['Passkontrolle'] },   // die Grenzkontrolle
  x1585: { g: ['Friede'] },   // der Frieden
  x1586: { z: ['Ausgang', 'Austritt'] },   // der Ausstieg
  x1587: { z: ['Service', 'Dienst'] },   // die Dienstleistung
  x1589: { g: ['Brötchen'] },   // die Semmel
  x1591: { g: ['Sahne'] },   // die Schlagsahne
  x1592: { g: ['Marmelade'] },   // die Konfitüre
  w0001: { z: ['von', 'seit'] },   // ab
  w0002: { z: ['doch', 'jedoch', 'sondern'] },   // aber
  w0004: { g: ['völlig', 'total', 'komplett', 'vollkommen'], z: ['bestimmt', 'ganz', 'unbedingt'] },   // absolut
  w0005: { z: ['hinunter', 'runter', 'bergab'] },   // abwärts
  w0006: { g: ['nicht da'], z: ['weg'] },   // abwesend
  w0008: { z: ['tätig'] },   // aktiv
  w0009: { z: ['neu', 'modern'] },   // aktuell
  w0010: { g: ['alleine'], z: ['einsam'] },   // allein
  w0011: { g: ['jedoch'], z: ['aber', 'doch'] },   // allerdings
  w0012: { z: ['generell', 'normalerweise'] },   // allgemein
  w0013: { z: ['gewöhnlich', 'normal', 'täglich'] },   // alltäglich
  w0014: { z: ['wenn'] },   // als
  w0015: { g: ['als wenn'], z: ['wie wenn'] },   // als ob
  w0016: { z: ['deshalb', 'daher', 'dann'] },   // also
  w0019: { z: ['weitere', 'übrige'] },   // andere
  w0020: { g: ['auf der anderen Seite'], z: ['aber'] },   // andererseits
  w0021: { z: ['verschieden', 'unterschiedlich'] },   // anders
  w0022: { g: ['am Anfang', 'zuerst'], z: ['zunächst', 'ursprünglich'] },   // anfangs
  w0023: { z: ['gemütlich', 'schön', 'bequem'] },   // angenehm
  w0024: { z: ['schüchtern', 'unsicher'] },   // ängstlich
  w0025: { z: ['ermüdend'] },   // anstrengend
  w0026: { g: ['da', 'dabei'] },   // anwesend
  w0028: { z: ['nervig', 'blöd'] },   // ärgerlich
  w0030: { g: ['ebenfalls'], z: ['sogar'] },   // auch
  w0031: { g: ['konzentriert'], z: ['vorsichtig'] },   // aufmerksam
  w0032: { z: ['hinauf', 'nach oben', 'bergauf'] },   // aufwärts
  w0033: { z: ['qualifiziert'] },   // ausgebildet
  w0034: { z: ['getrennt', 'entfernt'] },   // auseinander
  w0035: { g: ['hervorragend', 'perfekt'], z: ['super', 'toll', 'wunderbar'] },   // ausgezeichnet
  w0036: { z: ['fremd'] },   // ausländisch
  w0037: { g: ['genug', 'genügend'] },   // ausreichend
  w0038: { g: ['nur'], z: ['bloß', 'lediglich'] },   // ausschließlich
  w0039: { z: ['draußen'] },   // außen
  w0042: { g: ['zusätzlich', 'darüber hinaus'], z: ['auch'] },   // außerdem
  w0044: { g: ['demnächst'], z: ['gleich'] },   // bald
  w0046: { z: ['zufriedenstellend'] },   // befriedigend
  w0047: { z: ['fasziniert'] },   // begeistert
  w0048: { g: ['beschränkt'], z: ['limitiert'] },   // begrenzt
  w0050: { z: ['neben', 'in der Nähe von'] },   // bei
  w0051: { g: ['beides', 'alle beide'] },   // beide
  w0052: { g: ['fast'] },   // beinahe
  w0053: { z: ['berühmt'] },   // bekannt
  w0054: { g: ['populär'], z: ['bekannt'] },   // beliebt
  w0055: { z: ['komfortabel', 'gemütlich', 'angenehm'] },   // bequem
  w0056: { z: ['fertig', 'vorbereitet'] },   // bereit
  w0057: { g: ['schon'], z: ['längst'] },   // bereits
  w0058: { z: ['professionell'] },   // beruflich
  w0059: { z: ['tätig', 'angestellt'] },   // berufstätig
  w0060: { z: ['bekannt', 'prominent'] },   // berühmt
  w0061: { g: ['vor allem', 'insbesondere'], z: ['speziell', 'extra'] },   // besonders
  w0062: { g: ['sicher'], z: ['absolut', 'gewiss'] },   // bestimmt
  w0063: { z: ['blau', 'alkoholisiert'] },   // betrunken
  w0064: { g: ['ehe'] },   // bevor
  w0065: { g: ['günstig', 'preiswert'] },   // billig
  w0067: { g: ['bis jetzt'], z: ['bislang'] },   // bisher
  w0068: { g: ['etwas', 'ein wenig'], z: ['wenig'] },   // ein bisschen
  w0071: { g: ['bleich'] },   // blass
  w0073: { z: ['hell'] },   // blond
  w0074: { g: ['nur'], z: ['einfach'] },   // bloß
  w0075: { g: ['wütend', 'sauer'], z: ['schlecht', 'schlimm'] },   // böse
  w0076: { z: ['weit', 'groß'] },   // breit
  w0077: { g: ['farbig'], z: ['farbenfroh'] },   // bunt
  w0078: { g: ['dort'], z: ['hier', 'dann'] },   // da
  w0079: { z: ['anwesend', 'da'] },   // dabei
  w0082: { g: ['deshalb', 'deswegen', 'darum'], z: ['also'] },   // daher
  w0083: { z: ['früher'] },   // damals
  w0084: { z: ['um'] },   // damit
  w0085: { g: ['dann', 'anschließend', 'nachher'], z: ['später'] },   // danach
  w0086: { g: ['nebenan'] },   // daneben
  w0088: { g: ['vielen Dank'], z: ['danke schön'] },   // danke
  w0089: { g: ['danach'], z: ['nachher', 'später', 'anschließend'] },   // dann
  w0091: { g: ['ständig', 'immer'], z: ['immer wieder'] },   // dauernd
  w0092: { z: ['weil', 'nämlich'] },   // denn
  w0093: { g: ['deswegen', 'daher', 'darum'], z: ['also'] },   // deshalb
  w0094: { g: ['deshalb', 'daher', 'darum'], z: ['also'] },   // deswegen
  w0095: { g: ['klar'], z: ['eindeutig'] },   // deutlich
  w0096: { z: ['eng', 'stark'] },   // dicht
  w0097: { z: ['fett', 'übergewichtig'] },   // dick
  w0099: { g: ['dieses Mal'] },   // diesmal
  w0101: { z: ['sofort'] },   // direkt
  w0102: { z: ['trotzdem', 'dennoch'] },   // doch
  w0103: { z: ['zweimal', 'zweifach'] },   // doppelt
  w0104: { g: ['da'], z: ['dort drüben'] },   // dort
  w0105: { g: ['dahin', 'hin'] },   // dorthin
  w0106: { z: ['außen'] },   // draußen
  w0107: { z: ['eilig', 'sofort', 'unbedingt'] },   // dringend
  w0108: { z: ['innen'] },   // drinnen
  w0109: { z: ['gegenüber', 'dort'] },   // drüben
  w0110: { g: ['blöd'], z: ['doof'] },   // dumm
  w0111: { z: ['finster'] },   // dunkel
  w0112: { z: ['schlank', 'schmal', 'mager'] },   // dünn
  w0114: { z: ['chaotisch', 'unordentlich'] },   // durcheinander
  w0115: { g: ['im Durchschnitt'], z: ['ungefähr'] },   // durchschnittlich
  w0117: { g: ['gerade', 'vorhin', 'soeben'], z: ['halt'] },   // eben
  w0118: { g: ['auch'], z: ['gleichfalls', 'genauso'] },   // ebenfalls
  w0119: { z: ['lieber', 'mehr'] },   // eher
  w0120: { z: ['offen'] },   // ehrlich
  w0121: { z: ['ursprünglich', 'tatsächlich'] },   // eigentlich
  w0122: { z: ['dringend', 'schnell'] },   // eilig
  w0123: { g: ['klar'], z: ['deutlich', 'sicher'] },   // eindeutig
  w0124: { g: ['auf der einen Seite'] },   // einerseits
  w0125: { g: ['leicht'], z: ['simpel'] },   // einfach
  w0126: { g: ['ein paar', 'manche'], z: ['mehrere'] },   // einige
  w0127: { z: ['mal', 'früher'] },   // einmal
  w0128: { z: ['allein', 'alleine'] },   // einsam
  w0129: { g: ['inklusive'], z: ['mit'] },   // einschließlich
  w0131: { z: ['getrennt', 'allein', 'extra'] },   // einzeln
  w0132: { z: ['allein', 'einmalig'] },   // einzig
  w0133: { z: ['schick', 'chic'] },   // elegant
  w0134: { z: ['elektronisch'] },   // elektrisch
  w0135: { z: ['definitiv', 'sicher'] },   // endgültig
  w0136: { g: ['schließlich'], z: ['zuletzt', 'zum Schluss'] },   // endlich
  w0137: { z: ['schmal', 'knapp'] },   // eng
  w0139: { z: ['sicher'] },   // entschlossen
  w0140: { g: ['erholsam'], z: ['beruhigend', 'entspannt'] },   // entspannend
  w0143: { g: ['notwendig', 'nötig'] },   // erforderlich
  w0145: { z: ['ernsthaft', 'schlimm'] },   // ernst
  w0146: { z: ['müde', 'kaputt'] },   // erschöpft
  w0147: { z: ['nur', 'gerade', 'zuerst'] },   // erst
  w0148: { z: ['volljährig', 'groß'] },   // erwachsen
  w0149: { g: ['ungefähr', 'circa', 'rund'], z: ['fast'] },   // etwa
  w0150: { z: ['ein bisschen', 'was', 'ein wenig'] },   // etwas
  w0151: { g: ['vielleicht', 'möglicherweise'], z: ['wahrscheinlich'] },   // eventuell
  w0152: { z: ['immer', 'endlos', 'lange'] },   // ewig
  w0153: { g: ['zusätzlich'], z: ['besonders', 'separat'] },   // extra
  w0154: { z: ['sehr', 'besonders', 'äußerst'] },   // extrem
  w0155: { g: ['gerecht'] },   // fair
  w0157: { g: ['wenn'], z: ['sofern'] },   // falls
  w0159: { g: ['wunderbar', 'toll', 'großartig', 'super', 'prima', 'klasse'], z: ['herrlich', 'ausgezeichnet'] },   // fantastisch
  w0160: { g: ['beinahe', 'nahezu'] },   // fast
  w0161: { z: ['verdorben', 'schlecht'] },   // faul
  w0162: { z: ['bereit', 'zu Ende'] },   // fertig
  w0163: { z: ['stabil', 'hart'] },   // fest
  w0164: { z: ['fettig', 'dick'] },   // fett
  w0165: { z: ['nass'] },   // feucht
  w0167: { z: ['gerade', 'eben'] },   // flach
  w0170: { z: ['flüssig'] },   // fließend
  w0171: { z: ['nächste'] },   // folgend
  w0172: { z: ['unverschämt'] },   // frech
  w0173: { z: ['leer', 'kostenlos', 'gratis', 'unabhängig'] },   // frei
  w0174: { z: ['ehrenamtlich'] },   // freiwillig
  w0175: { z: ['unbekannt', 'ausländisch'] },   // fremd
  w0176: { g: ['nett'], z: ['höflich', 'sympathisch'] },   // freundlich
  w0178: { z: ['zufrieden', 'fröhlich', 'glücklich'] },   // froh
  w0179: { z: ['froh', 'lustig', 'glücklich', 'heiter'] },   // fröhlich
  w0181: { z: ['damals'] },   // früher
  w0182: { z: ['wegen'] },   // für
  w0183: { g: ['schrecklich', 'fürchterlich'], z: ['schlimm'] },   // furchtbar
  w0184: { g: ['völlig', 'komplett'], z: ['vollständig', 'total', 'absolut', 'gesamt'] },   // ganz
  w0185: { g: ['überhaupt nicht'], z: ['nie'] },   // gar nicht
  w0187: { g: ['passend'] },   // geeignet
  w0188: { z: ['riskant'] },   // gefährlich
  w0189: { z: ['um'] },   // gegen
  w0191: { z: ['heimlich'] },   // geheim
  w0192: { g: ['zusammen'], z: ['miteinander'] },   // gemeinsam
  w0193: { z: ['bequem', 'angenehm'] },   // gemütlich
  w0194: { g: ['exakt'], z: ['präzise', 'richtig', 'sicher'] },   // genau
  w0195: { g: ['ebenso'], z: ['gleich'] },   // genauso
  w0196: { g: ['ausreichend', 'genügend'] },   // genug
  w0197: { g: ['im Moment', 'momentan'], z: ['eben', 'jetzt', 'zurzeit', 'flach'] },   // gerade
  w0198: { z: ['gerade'] },   // geradeaus
  w0199: { g: ['fair'] },   // gerecht
  w0200: { z: ['niedrig', 'wenig', 'klein'] },   // gering
  w0201: { g: ['gerne'] },   // gern
  w0202: { z: ['getrennt'] },   // geschieden
  w0203: { g: ['neugierig'] },   // gespannt
  w0205: { z: ['fit'] },   // gesund
  w0206: { g: ['gewöhnt'] },   // gewohnt
  w0207: { g: ['normalerweise', 'üblicherweise'], z: ['normal', 'üblich', 'meistens', 'alltäglich'] },   // gewöhnlich
  w0209: { g: ['rutschig'] },   // glatt
  w0210: { z: ['sofort', 'bald', 'selbe', 'genauso', 'identisch'] },   // gleich
  w0211: { g: ['ebenfalls', 'ebenso'], z: ['auch'] },   // gleichfalls
  w0213: { g: ['zur gleichen Zeit', 'zugleich'], z: ['parallel'] },   // gleichzeitig
  w0214: { z: ['froh', 'zufrieden', 'fröhlich'] },   // glücklich
  w0215: { g: ['kostenlos', 'umsonst'], z: ['frei'] },   // gratis
  w0216: { z: ['riesig'] },   // groß
  w0217: { g: ['sorgfältig'], z: ['genau', 'ordentlich', 'intensiv'] },   // gründlich
  w0219: { g: ['billig', 'preiswert', 'preisgünstig'] },   // günstig
  w0220: { z: ['schön', 'wohl'] },   // gut
  w0222: { z: ['Teilzeit'] },   // halbtags
  w0223: { g: ['hi'], z: ['guten Tag'] },   // hallo
  w0224: { z: ['stabil'] },   // haltbar
  w0225: { z: ['fest', 'streng'] },   // hart
  w0227: { g: ['oft'], z: ['oftmals', 'immer wieder'] },   // häufig
  w0228: { z: ['geheim'] },   // heimlich
  w0229: { z: ['warm'] },   // heiß
  w0231: { z: ['freundlich', 'warm'] },   // herzlich
  w0233: { z: ['da'] },   // hier
  w0234: { z: ['hierhin', 'her', 'hier'] },   // hierher
  w0235: { z: ['dahinten'] },   // hinten
  w0237: { z: ['geschichtlich'] },   // historisch
  w0239: { g: ['maximal'], z: ['nicht mehr als'] },   // höchstens
  w0240: { z: ['ich hoffe'] },   // hoffentlich
  w0241: { z: ['freundlich', 'nett'] },   // höflich
  w0242: { g: ['schön'], z: ['süß', 'niedlich', 'attraktiv'] },   // hübsch
  w0244: { g: ['perfekt', 'optimal'] },   // ideal
  w0245: { z: ['verboten'] },   // illegal
  w0246: { g: ['stets'], z: ['ständig', 'dauernd', 'jedes Mal', 'jederzeit'] },   // immer
  w0247: { z: ['innerhalb'] },   // in
  w0249: { z: ['persönlich', 'einzeln'] },   // individuell
  w0250: { g: ['einschließlich'], z: ['inbegriffen', 'mit'] },   // inklusive
  w0251: { z: ['drinnen', 'drin'] },   // innen
  w0252: { z: ['in', 'während'] },   // innerhalb
  w0253: { z: ['zusammen', 'im Ganzen'] },   // insgesamt
  w0254: { g: ['klug', 'schlau'], z: ['begabt'] },   // intelligent
  w0255: { z: ['stark', 'gründlich'] },   // intensiv
  w0256: { z: ['spannend'] },   // interessant
  w0257: { z: ['neugierig'] },   // interessiert
  w0258: { z: ['weltweit'] },   // international
  w0259: { g: ['mittlerweile', 'in der Zwischenzeit'], z: ['jetzt', 'nun', 'schon', 'währenddessen', 'übrigens'] },   // inzwischen
  w0260: { z: ['eines Tages', 'einmal', 'mal'] },   // irgendwann
  w0261: { z: ['doch'] },   // ja
  w0262: { g: ['je … umso'] },   // je … desto
  w0263: { z: ['alle'] },   // jeder
  w0264: { g: ['zu jeder Zeit'], z: ['immer'] },   // jederzeit
  w0265: { z: ['immer'] },   // jedes Mal
  w0266: { g: ['aber', 'allerdings'], z: ['doch'] },   // jedoch
  w0267: { g: ['je'], z: ['schon einmal', 'schon mal', 'überhaupt'] },   // jemals
  w0268: { g: ['irgendjemand'], z: ['einer'] },   // jemand
  w0269: { g: ['nun'], z: ['im Moment', 'gerade', 'momentan'] },   // jetzt
  w0270: { z: ['jedes Mal', 'je', 'immer'] },   // jeweils
  w0272: { z: ['kühl', 'eiskalt'] },   // kalt
  w0273: { g: ['defekt'] },   // kaputt
  w0274: { z: ['fast nicht', 'fast nie', 'fast kein', 'selten'] },   // kaum
  w0275: { z: ['nicht', 'nichts'] },   // kein
  w0276: { z: ['deutlich', 'eindeutig', 'natürlich', 'selbstverständlich'] },   // klar
  w0277: { z: ['jung', 'gering'] },   // klein
  w0278: { g: ['intelligent', 'schlau'], z: ['vernünftig'] },   // klug
  w0279: { z: ['wenig', 'fast'] },   // knapp
  w0280: { g: ['seltsam', 'merkwürdig'], z: ['lustig', 'witzig', 'eigenartig'] },   // komisch
  w0281: { g: ['völlig', 'vollständig', 'total'], z: ['ganz', 'absolut'] },   // komplett
  w0282: { g: ['komplex'], z: ['schwierig', 'schwer'] },   // kompliziert
  w0283: { g: ['physisch'] },   // körperlich
  w0284: { g: ['richtig'], z: ['genau'] },   // korrekt
  w0285: { g: ['gratis', 'umsonst'], z: ['frei'] },   // kostenlos
  w0286: { g: ['stark'] },   // kräftig
  w0287: { z: ['erkältet'] },   // krank
  w0288: { z: ['fantasievoll'] },   // kreativ
  w0290: { z: ['kalt', 'frisch'] },   // kühl
  w0294: { g: ['neulich', 'vor Kurzem', 'letztens'], z: ['vorhin'] },   // kürzlich
  w0295: { z: ['lange', 'groß'] },   // lang
  w0296: { g: ['lange Zeit'], z: ['lang', 'längst'] },   // lange
  w0297: { z: ['allmählich'] },   // langsam
  w0298: { g: ['schon lange'], z: ['schon', 'bereits'] },   // längst
  w0299: { z: ['uninteressant'] },   // langweilig
  w0301: { g: ['köstlich'], z: ['gut', 'schmackhaft'] },   // lecker
  w0302: { g: ['unverheiratet'], z: ['alleinstehend', 'single'] },   // ledig
  w0303: { z: ['frei'] },   // leer
  w0304: { g: ['einfach'] },   // leicht
  w0305: { z: ['schade', 'unglücklicherweise'] },   // leider
  w0306: { z: ['ruhig', 'still'] },   // leise
  w0307: { z: ['vorige', 'vergangene'] },   // letzte
  w0308: { z: ['nett', 'süß', 'freundlich', 'brav'] },   // lieb
  w0310: { z: ['entspannt', 'lose'] },   // locker
  w0311: { g: ['witzig'], z: ['komisch', 'fröhlich'] },   // lustig
  w0312: { z: ['dünn', 'fettarm'] },   // mager
  w0313: { g: ['einmal'] },   // mal
  w0314: { z: ['Mensch'] },   // man
  w0315: { g: ['einige'], z: ['ein paar'] },   // manche
  w0316: { g: ['ab und zu', 'gelegentlich', 'hin und wieder'] },   // manchmal
  w0318: { g: ['höchstens'] },   // maximal
  w0320: { g: ['einige', 'ein paar'], z: ['viele', 'verschiedene'] },   // mehrere
  w0321: { g: ['von mir aus'] },   // meinetwegen
  w0322: { g: ['meist'], z: ['oft', 'normalerweise', 'in der Regel', 'häufig'] },   // meistens
  w0323: { z: ['human'] },   // menschlich
  w0324: { g: ['komisch', 'seltsam'], z: ['eigenartig', 'ungewöhnlich'] },   // merkwürdig
  w0325: { z: ['warm', 'weich', 'sanft'] },   // mild
  w0326: { g: ['wenigstens'], z: ['zumindest'] },   // mindestens
  w0327: { z: ['per'] },   // mit
  w0328: { z: ['zusammen', 'einander', 'gemeinsam', 'untereinander'] },   // miteinander
  w0329: { z: ['in der Mitte'] },   // mitten
  w0330: { g: ['inzwischen'], z: ['in der Zwischenzeit', 'jetzt', 'nun', 'schon', 'übrigens'] },   // mittlerweile
  w0331: { z: ['eingerichtet'] },   // möbliert
  w0332: { z: ['neu'] },   // modern
  w0334: { g: ['so … wie möglich'], z: ['wenn möglich'] },   // möglichst
  w0335: { z: ['erschöpft', 'kaputt'] },   // müde
  w0337: { z: ['tapfer'] },   // mutig
  w0338: { z: ['zu', 'in', 'danach'] },   // nach
  w0339: { z: ['nach', 'danach'] },   // nachdem
  w0340: { g: ['später'], z: ['danach', 'dann', 'gleich'] },   // nachher
  w0341: { z: ['kommende', 'folgende'] },   // nächste
  w0342: { g: ['nahe'], z: ['in der Nähe'] },   // nah
  w0343: { z: ['denn', 'weil', 'also'] },   // nämlich
  w0344: { z: ['feucht'] },   // nass
  w0346: { g: ['selbstverständlich', 'klar'], z: ['sicher'] },   // natürlich
  w0347: { z: ['bei', 'an', 'daneben'] },   // neben
  w0348: { z: ['daneben', 'neben'] },   // nebenan
  w0349: { z: ['schlecht'] },   // negativ
  w0351: { z: ['aufgeregt', 'unruhig', 'angespannt', 'gestresst'] },   // nervös
  w0352: { g: ['freundlich'], z: ['sympathisch', 'lieb', 'höflich'] },   // nett
  w0354: { z: ['gespannt', 'interessiert'] },   // neugierig
  w0355: { g: ['kürzlich', 'vor Kurzem', 'letztens'], z: ['vorhin'] },   // neulich
  w0356: { z: ['kein'] },   // nicht
  w0357: { g: ['gar nichts'] },   // nichts
  w0358: { g: ['niemals'], z: ['noch nie', 'gar nicht'] },   // nie
  w0359: { z: ['tief', 'gering'] },   // niedrig
  w0360: { g: ['keiner'] },   // niemand
  w0361: { g: ['nirgendwo'] },   // nirgends
  w0362: { g: ['immer noch', 'noch immer'], z: ['erst', 'mehr'] },   // noch
  w0363: { g: ['noch einmal', 'nochmals'], z: ['wieder', 'erneut'] },   // noch mal
  w0364: { z: ['gewöhnlich', 'üblich'] },   // normal
  w0365: { g: ['gewöhnlich', 'üblicherweise', 'in der Regel'], z: ['meistens', 'eigentlich'] },   // normalerweise
  w0366: { g: ['notwendig', 'erforderlich'] },   // nötig
  w0367: { g: ['nötig', 'erforderlich'], z: ['unbedingt'] },   // notwendig
  w0368: { g: ['jetzt'], z: ['inzwischen', 'mittlerweile', 'eben'] },   // nun
  w0369: { g: ['bloß', 'lediglich'], z: ['ausschließlich'] },   // nur
  w0370: { g: ['hilfreich'], z: ['praktisch', 'sinnvoll'] },   // nützlich
  w0371: { z: ['dass', 'wenn'] },   // ob
  w0373: { z: ['auch wenn', 'trotz', 'trotzdem'] },   // obwohl
  w0374: { z: ['beziehungsweise'] },   // oder
  w0375: { g: ['geöffnet'], z: ['auf'] },   // offen
  w0376: { z: ['staatlich'] },   // öffentlich
  w0377: { z: ['formell'] },   // offiziell
  w0378: { g: ['häufig'], z: ['oftmals', 'immer wieder'] },   // oft
  w0380: { z: ['positiv'] },   // optimistisch
  w0381: { z: ['aufgeräumt', 'sauber', 'regelmäßig'] },   // ordentlich
  w0382: { g: ['einige', 'mehrere'], z: ['wenige'] },   // ein paar
  w0383: { z: ['unangenehm'] },   // peinlich
  w0384: { z: ['mit', 'über', 'durch', 'via'] },   // per
  w0385: { g: ['ausgezeichnet'], z: ['ideal', 'hervorragend', 'fantastisch', 'optimal'] },   // perfekt
  w0386: { z: ['privat', 'individuell', 'selbst'] },   // persönlich
  w0387: { g: ['auf einmal'], z: ['unerwartet', 'überraschend'] },   // plötzlich
  w0389: { z: ['gut', 'optimistisch'] },   // positiv
  w0390: { z: ['nützlich'] },   // praktisch
  w0391: { g: ['günstig', 'billig', 'preisgünstig'] },   // preiswert
  w0392: { g: ['toll', 'super', 'klasse', 'großartig', 'wunderbar', 'fantastisch'], z: ['ausgezeichnet', 'gut'] },   // prima
  w0393: { z: ['persönlich', 'speziell'] },   // privat
  w0394: { g: ['je'] },   // pro
  w0395: { z: ['rechtzeitig', 'genau'] },   // pünktlich
  w0398: { z: ['pünktlich', 'früh genug'] },   // rechtzeitig
  w0399: { z: ['ordentlich'] },   // regelmäßig
  w0400: { z: ['wohlhabend'] },   // reich
  w0402: { g: ['korrekt'], z: ['wahr', 'genau'] },   // richtig
  w0403: { g: ['sehr groß'], z: ['enorm', 'gewaltig', 'groß'] },   // riesig
  w0405: { z: ['nach hinten', 'zurück'] },   // rückwärts
  w0406: { g: ['still', 'leise'] },   // ruhig
  w0407: { z: ['ungefähr', 'etwa', 'circa', 'zirka'] },   // rund
  w0409: { z: ['voll'] },   // satt
  w0411: { z: ['wütend', 'böse', 'verärgert', 'ärgerlich'] },   // sauer
  w0412: { z: ['leider'] },   // schade
  w0413: { z: ['ungesund', 'gefährlich'] },   // schädlich
  w0414: { z: ['spitz', 'bitter'] },   // scharf
  w0415: { g: ['dünn'], z: ['mager', 'schmal'] },   // schlank
  w0416: { z: ['schlimm', 'übel', 'böse'] },   // schlecht
  w0417: { g: ['am Ende'], z: ['endlich', 'zuletzt', 'letztendlich', 'zum Schluss'] },   // schließlich
  w0418: { z: ['schlecht', 'furchtbar', 'schrecklich', 'böse'] },   // schlimm
  w0419: { z: ['eng'] },   // schmal
  w0420: { g: ['dreckig'] },   // schmutzig
  w0421: { z: ['rasch'] },   // schnell
  w0422: { g: ['bereits'], z: ['längst', 'sowieso'] },   // schon
  w0423: { z: ['hübsch', 'gut', 'wunderbar'] },   // schön
  w0424: { g: ['furchtbar', 'fürchterlich'], z: ['schlimm'] },   // schrecklich
  w0426: { z: ['schuldig', 'verantwortlich'] },   // schuld
  w0427: { z: ['kraftlos'] },   // schwach
  w0429: { g: ['schwierig'], z: ['hart', 'kompliziert'] },   // schwer
  w0430: { g: ['schwer'], z: ['kompliziert', 'hart'] },   // schwierig
  w0431: { z: ['viel', 'besonders', 'wirklich'] },   // sehr
  w0432: { z: ['ab', 'seitdem'] },   // seit
  w0433: { g: ['seither'], z: ['seit'] },   // seitdem
  w0434: { g: ['selber'], z: ['sogar', 'allein', 'persönlich'] },   // selbst
  w0435: { g: ['selbständig'], z: ['unabhängig', 'freiberuflich'] },   // selbstständig
  w0436: { g: ['natürlich', 'klar'], z: ['sicher'] },   // selbstverständlich
  w0437: { z: ['nicht oft', 'kaum'] },   // selten
  w0438: { g: ['komisch', 'merkwürdig'], z: ['eigenartig', 'ungewöhnlich'] },   // seltsam
  w0439: { z: ['bestimmt', 'gewiss', 'überzeugt'] },   // sicher
  w0440: { g: ['vernünftig'], z: ['logisch', 'nützlich'] },   // sinnvoll
  w0442: { z: ['nachdem', 'wenn'] },   // sobald
  w0443: { g: ['so dass'], z: ['also', 'deshalb'] },   // sodass
  w0444: { z: ['gleich', 'direkt', 'jetzt'] },   // sofort
  w0445: { z: ['selbst', 'auch'] },   // sogar
  w0446: { z: ['während'] },   // solange
  w0447: { z: ['aber'] },   // sondern
  w0449: { g: ['ansonsten'], z: ['andernfalls', 'oder'] },   // sonst
  w0450: { g: ['ohnehin'], z: ['eh', 'schon'] },   // sowieso
  w0451: { z: ['nicht nur … sondern auch'] },   // sowohl … als auch
  w0452: { z: ['gesellschaftlich'] },   // sozial
  w0453: { z: ['aufregend', 'interessant'] },   // spannend
  w0454: { z: ['geizig'] },   // sparsam
  w0457: { z: ['besondere', 'privat'] },   // speziell
  w0459: { g: ['immer', 'dauernd'], z: ['immer wieder', 'ganze Zeit'] },   // ständig
  w0460: { z: ['kräftig', 'intensiv'] },   // stark
  w0461: { g: ['anstatt'], z: ['anstelle'] },   // statt
  w0463: { g: ['ruhig'], z: ['leise'] },   // still
  w0465: { z: ['hart', 'strikt'] },   // streng
  w0466: { g: ['toll', 'prima', 'klasse', 'großartig'], z: ['wunderbar', 'fantastisch'] },   // super
  w0467: { z: ['niedlich', 'lieb'] },   // süß
  w0468: { g: ['nett'], z: ['freundlich'] },   // sympathisch
  w0469: { g: ['wirklich'], z: ['echt', 'in der Tat'] },   // tatsächlich
  w0474: { g: ['super', 'prima', 'klasse', 'großartig', 'wunderbar', 'fantastisch'], z: ['schön'] },   // toll
  w0475: { z: ['gestorben', 'verstorben'] },   // tot
  w0477: { z: ['unglücklich'] },   // traurig
  w0478: { z: ['loyal'] },   // treu
  w0480: { z: ['obwohl'] },   // trotz
  w0481: { g: ['dennoch'], z: ['doch', 'obwohl'] },   // trotzdem
  w0483: { z: ['auf', 'von'] },   // über
  w0485: { g: ['gar'], z: ['absolut'] },   // überhaupt
  w0487: { z: ['normal', 'gewöhnlich', 'verbreitet', 'typisch'] },   // üblich
  w0488: { z: ['nebenbei', 'inzwischen'] },   // übrigens
  w0489: { z: ['gegen'] },   // um
  w0490: { z: ['damit'] },   // um … zu
  w0491: { g: ['andersherum'], z: ['im Gegenteil'] },   // umgekehrt
  w0492: { g: ['kostenlos', 'gratis'], z: ['vergeblich'] },   // umsonst
  w0493: { g: ['auf jeden Fall'], z: ['bestimmt', 'dringend'] },   // unbedingt
  w0495: { g: ['etwa', 'circa', 'zirka', 'rund'], z: ['fast'] },   // ungefähr
  w0496: { z: ['außergewöhnlich', 'seltsam', 'merkwürdig'] },   // ungewöhnlich
  w0497: { z: ['unfassbar', 'erstaunlich'] },   // unglaublich
  w0498: { z: ['darunter'] },   // unten
  w0500: { g: ['verschieden'], z: ['anders'] },   // unterschiedlich
  w0501: { g: ['auf dem Weg'] },   // unterwegs
  w0502: { z: ['eigentlich', 'anfangs', 'zuerst', 'am Anfang', 'früher', 'zunächst', 'tatsächlich'] },   // ursprünglich
  w0504: { z: ['zuständig'] },   // verantwortlich
  w0505: { g: ['untersagt', 'nicht erlaubt'], z: ['illegal'] },   // verboten
  w0506: { g: ['umsonst'] },   // vergeblich
  w0509: { g: ['wahrscheinlich'], z: ['wohl', 'vielleicht', 'möglicherweise'] },   // vermutlich
  w0510: { z: ['sinnvoll', 'klug', 'logisch'] },   // vernünftig
  w0511: { z: ['gezwungen', 'verantwortlich'] },   // verpflichtet
  w0512: { z: ['wahnsinnig'] },   // verrückt
  w0513: { g: ['unterschiedlich'], z: ['anders'] },   // verschieden
  w0514: { z: ['klar', 'deutlich', 'nachvollziehbar'] },   // verständlich
  w0516: { g: ['eine Menge'], z: ['sehr', 'zahlreich'] },   // viel
  w0517: { g: ['möglicherweise', 'eventuell'], z: ['wahrscheinlich'] },   // vielleicht
  w0518: { z: ['überfüllt', 'besetzt'] },   // voll
  w0519: { g: ['komplett', 'total', 'ganz'], z: ['vollständig', 'absolut'] },   // völlig
  w0520: { z: ['aus', 'ab'] },   // von
  w0522: { g: ['besonders', 'insbesondere'], z: ['hauptsächlich'] },   // vor allem
  w0523: { g: ['wahrscheinlich', 'vermutlich'], z: ['ungefähr', 'etwa'] },   // voraussichtlich
  w0524: { g: ['zu Ende'], z: ['aus', 'vorüber', 'beendet'] },   // vorbei
  w0526: { g: ['zuvor', 'davor'], z: ['früher'] },   // vorher
  w0527: { g: ['eben', 'gerade', 'soeben'], z: ['vor Kurzem', 'kürzlich', 'neulich'] },   // vorhin
  w0528: { g: ['vorübergehend'], z: ['erst einmal', 'zunächst', 'provisorisch'] },   // vorläufig
  w0529: { g: ['vorn'], z: ['davor'] },   // vorne
  w0530: { z: ['aufmerksam'] },   // vorsichtig
  w0531: { z: ['munter'] },   // wach
  w0532: { z: ['richtig', 'echt', 'wirklich', 'korrekt'] },   // wahr
  w0533: { z: ['bei', 'wenn', 'solange'] },   // während
  w0534: { g: ['vermutlich'], z: ['wohl', 'vielleicht'] },   // wahrscheinlich
  w0535: { z: ['um wie viel Uhr'] },   // wann
  w0536: { z: ['heiß'] },   // warm
  w0537: { g: ['wieso', 'weshalb'] },   // warum
  w0540: { z: ['verschwunden', 'fort'] },   // weg
  w0541: { g: ['aufgrund'], z: ['durch', 'für'] },   // wegen
  w0543: { z: ['sanft', 'zart'] },   // weich
  w0544: { g: ['da'], z: ['denn'] },   // weil
  w0545: { z: ['entfernt', 'fern', 'breit'] },   // weit
  w0546: { z: ['was für ein'] },   // welcher
  w0547: { g: ['auf der ganzen Welt'], z: ['global', 'international'] },   // weltweit
  w0548: { z: ['ein bisschen', 'gering'] },   // wenig
  w0549: { g: ['zumindest'], z: ['mindestens'] },   // wenigstens
  w0550: { g: ['falls'], z: ['als', 'sobald', 'immer wenn'] },   // wenn
  w0552: { z: ['kostbar', 'teuer'] },   // wertvoll
  w0553: { z: ['bedeutend'] },   // wichtig
  w0554: { z: ['als'] },   // wie
  w0555: { g: ['erneut'], z: ['noch einmal', 'nochmal'] },   // wieder
  w0557: { g: ['warum', 'weshalb'] },   // wieso
  w0558: { g: ['wie viele'] },   // wie viel
  w0560: { z: ['stürmisch'] },   // windig
  w0561: { g: ['tatsächlich', 'echt'] },   // wirklich
  w0563: { z: ['von wo'] },   // woher
  w0565: { g: ['wahrscheinlich', 'vermutlich'], z: ['gut'] },   // wohl
  w0566: { g: ['wolkig'], z: ['bedeckt'] },   // bewölkt
  w0567: { g: ['toll', 'super', 'prima', 'großartig', 'fantastisch', 'klasse'], z: ['herrlich', 'wunderschön'] },   // wunderbar
  w0568: { g: ['sehr schön'], z: ['herrlich', 'traumhaft', 'wunderbar'] },   // wunderschön
  w0569: { g: ['zornig', 'sauer', 'böse'], z: ['verärgert', 'ärgerlich'] },   // wütend
  w0570: { g: ['viele'], z: ['mehrere', 'eine Menge'] },   // zahlreich
  w0572: { g: ['recht'], z: ['relativ', 'ganz', 'sehr', 'einigermaßen'] },   // ziemlich
  w0573: { z: ['nach', 'bei'] },   // zu
  w0574: { g: ['zunächst', 'erst', 'als Erstes'], z: ['vorher'] },   // zuerst
  w0575: { g: ['durch Zufall'] },   // zufällig
  w0576: { z: ['froh', 'glücklich'] },   // zufrieden
  w0577: { g: ['künftig', 'in Zukunft'] },   // zukünftig
  w0578: { g: ['zum Schluss', 'als Letztes'], z: ['letzte Mal', 'schließlich', 'am Ende'] },   // zuletzt
  w0579: { g: ['wenigstens'], z: ['mindestens', 'jedenfalls'] },   // zumindest
  w0580: { g: ['zuerst', 'erst', 'erst einmal'] },   // zunächst
  w0581: { z: ['rückwärts', 'wieder'] },   // zurück
  w0582: { g: ['momentan', 'derzeit', 'im Moment'], z: ['gerade', 'jetzt', 'aktuell'] },   // zurzeit
  w0583: { g: ['gemeinsam'], z: ['miteinander'] },   // zusammen
  w0584: { g: ['extra'], z: ['außerdem', 'darüber hinaus', 'auch', 'mehr'] },   // zusätzlich
  w0585: { g: ['verantwortlich'] },   // zuständig
  w0586: { z: ['verlässlich', 'vertrauenswürdig'] },   // zuverlässig
  w0587: { z: ['obwohl', 'allerdings'] },   // zwar … aber
  w0589: { z: ['bei', 'neben', 'auf'] },   // an
  w0590: { z: ['über', 'an'] },   // auf
  w0591: { z: ['von'] },   // aus
  w0593: { z: ['vermutlich'] },   // angeblich
  w0596: { z: ['geschäftlich', 'wirtschaftlich'] },   // kommerziell
  w0597: { g: ['derselbe', 'dieselbe', 'dasselbe', 'gleiche', 'gleich'] },   // selbe
  w0598: { z: ['gegen', 'trotz'] },   // entgegen
  w0599: { g: ['beschäftigt sein'], z: ['viel zu tun haben'] },   // eingespannt sein
  w0600: { z: ['klagen'] },   // vor Gericht gehen
  w0602: { z: ['genießbar'] },   // essbar
  w0603: { g: ['sehr kalt'], z: ['kalt'] },   // eiskalt
  w0604: { g: ['schwindlig'] },   // schwindelig
  w0605: { g: ['verfügbar sein'] },   // zur Verfügung stehen
  w0606: { g: ['verboten sein', 'nicht erlaubt sein'] },   // untersagt sein
  w0607: { z: ['traditionell'] },   // klassisch
  w0608: { z: ['entspannend'] },   // beruhigend
  w0609: { z: ['festlich'] },   // feierlich
  w0610: { z: ['barrierefrei'] },   // barrierearm
  w0611: { z: ['kinderfreundlich'] },   // familienfreundlich
  w0612: { g: ['kreativ'], z: ['einfallsreich'] },   // fantasievoll
  w0615: { g: ['halbwegs'], z: ['ziemlich'] },   // einigermaßen
  w0616: { g: ['im Prinzip', 'prinzipiell'], z: ['generell', 'eigentlich', 'im Grunde'] },   // grundsätzlich
  w0617: { z: ['einfallen'] },   // durch den Kopf gehen
  w0618: { g: ['mit Hilfe'], z: ['durch', 'mit'] },   // mithilfe
  w0619: { z: ['engagiert', 'begeistert'] },   // motiviert
  w0621: { z: ['aus dem Weg gehen', 'Platz machen'] },   // zur Seite gehen
  w0622: { z: ['zu sehen'] },   // sichtbar
  w0623: { g: ['auf der einen Seite … auf der anderen Seite'], z: ['zum einen … zum anderen'] },   // einerseits … andererseits
  w0624: { z: ['sowohl … als auch'] },   // nicht nur … sondern auch
  w0625: { g: ['freiwillig'] },   // ehrenamtlich
  w0626: { g: ['arm', 'hilfsbedürftig'] },   // bedürftig
  w0627: { z: ['restlich'] },   // übrig
  w0628: { z: ['multikulturell'] },   // interkulturell
  w0629: { g: ['deutschlandweit', 'in ganz Deutschland'], z: ['landesweit'] },   // bundesweit
  w0630: { g: ['ökonomisch'], z: ['finanziell', 'kommerziell'] },   // wirtschaftlich
  w0631: { g: ['überraschend'], z: ['unglaublich'] },   // erstaunlich
  w0633: { z: ['zueinander', 'miteinander', 'einander'] },   // aneinander
  w0634: { z: ['einander'] },   // füreinander
  w0636: { g: ['bemühen', 'anstrengen'], z: ['sein Bestes geben'] },   // sich Mühe geben
  w0637: { g: ['entscheiden', 'beschließen'], z: ['einen Entschluss fassen'] },   // eine Entscheidung treffen
  w0638: { g: ['einen Vertrag abschließen'], z: ['einen Vertrag machen', 'einen Vertrag unterschreiben'] },   // einen Vertrag schließen
  w0640: { g: ['ausgeglichen'], z: ['gesund'] },   // ausgewogen
  w0641: { z: ['unzufrieden', 'traurig'] },   // enttäuscht
};
