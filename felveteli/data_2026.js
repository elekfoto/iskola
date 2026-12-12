window.DEFAULT_TESTS_2026 = (function () {
  const svgMagyar3 = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 140" width="780" height="140">
      <rect width="780" height="140" fill="#ffffff"/>
      <g font-family="sans-serif" text-anchor="middle">
        <rect x="8" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="67" y="34" font-size="16" font-weight="bold">A</text><text x="67" y="92" font-size="34">💣🐦</text>
        <rect x="137" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="196" y="34" font-size="16" font-weight="bold">B</text><text x="196" y="92" font-size="34">🐴🦷</text>
        <rect x="266" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="325" y="34" font-size="16" font-weight="bold">C</text><text x="325" y="92" font-size="28">🐷💭🌰</text>
        <rect x="395" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="454" y="34" font-size="16" font-weight="bold">D</text><text x="454" y="92" font-size="34">🙈👑</text>
        <rect x="524" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="583" y="34" font-size="16" font-weight="bold">E</text><text x="583" y="92" font-size="34">🧹📦</text>
        <rect x="653" y="8" width="118" height="124" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><text x="712" y="34" font-size="16" font-weight="bold">F</text><text x="712" y="92" font-size="28">🦟➡️🐘</text>
      </g>
    </svg>
  `);

  const svgMatek3Map = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 230" width="560" height="230">
      <rect width="560" height="230" fill="#f8fafc" rx="12"/>
      <g font-family="sans-serif" font-weight="bold" text-anchor="middle">
        <rect x="30" y="30" width="140" height="115" rx="16" fill="#dbeafe" stroke="#2563eb" stroke-width="2.5"/><text x="100" y="82" font-size="15" fill="#1e3a8a">Németország</text><text x="100" y="106" font-size="18" fill="#1d4ed8">(N)</text>
        <rect x="250" y="20" width="170" height="95" rx="16" fill="#fef3c7" stroke="#d97706" stroke-width="2.5"/><text x="335" y="62" font-size="15" fill="#78350f">Lengyelország</text><text x="335" y="86" font-size="18" fill="#b45309">(L)</text>
        <rect x="175" y="100" width="135" height="60" rx="14" fill="#dcfce7" stroke="#16a34a" stroke-width="2.5"/><text x="242" y="128" font-size="14" fill="#14532d">Csehország</text><text x="242" y="148" font-size="16" fill="#15803d">(C)</text>
        <rect x="135" y="162" width="140" height="52" rx="14" fill="#fee2e2" stroke="#dc2626" stroke-width="2.5"/><text x="205" y="186" font-size="14" fill="#7f1d1d">Ausztria</text><text x="205" y="205" font-size="16" fill="#b91c1c">(A)</text>
        <rect x="315" y="125" width="165" height="55" rx="14" fill="#f3e8ff" stroke="#9333ea" stroke-width="2.5"/><text x="397" y="150" font-size="14" fill="#581c87">Szlovákia</text><text x="397" y="170" font-size="16" fill="#7e22ce">(S)</text>
      </g>
    </svg>
  `);

  const svgMatek4Chart = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 340" width="380" height="340">
      <rect width="380" height="340" fill="#ffffff"/>
      <g stroke="#cbd5e1" stroke-width="1">
        ${Array.from({length: 11}, (_, i) => `<line x1="50" y1="${310 - i*26}" x2="310" y2="${310 - i*26}"/><line x1="${50 + i*26}" y1="50" x2="${50 + i*26}" y2="310"/>`).join('')}
      </g>
      <line x1="50" y1="310" x2="325" y2="310" stroke="#0f172a" stroke-width="2"/><line x1="50" y1="310" x2="50" y2="35" stroke="#0f172a" stroke-width="2"/>
      <g font-family="sans-serif" font-size="11" fill="#334155" text-anchor="middle">
        ${Array.from({length: 11}, (_, i) => `<text x="${50 + i*26}" y="326">${i}</text><text x="36" y="${314 - i*26}">${i}</text>`).join('')}
        <text x="180" y="338" font-weight="bold">Elégedettség (pont)</text><text x="16" y="180" font-weight="bold" transform="rotate(-90 16,180)">Ajánlás (pont)</text>
      </g>
      <g fill="#2563eb">
        <circle cx="${50 + 3*26}" cy="${310 - 1*26}" r="5.5"/><circle cx="${50 + 4*26}" cy="${310 - 5*26}" r="5.5"/><circle cx="${50 + 5*26}" cy="${310 - 5*26}" r="5.5"/>
        <circle cx="${50 + 6*26}" cy="${310 - 3*26}" r="5.5"/><circle cx="${50 + 6*26}" cy="${310 - 4*26}" r="5.5"/><circle cx="${50 + 6*26}" cy="${310 - 7*26}" r="5.5"/>
        <circle cx="${50 + 7*26}" cy="${310 - 6*26}" r="5.5"/><circle cx="${50 + 7*26}" cy="${310 - 8*26}" r="5.5"/><circle cx="${50 + 8*26}" cy="${310 - 7*26}" r="5.5"/>
        <circle cx="${50 + 8*26}" cy="${310 - 9*26}" r="5.5"/><circle cx="${50 + 8*26}" cy="${310 - 10*26}" r="5.5"/><circle cx="${50 + 9*26}" cy="${310 - 8*26}" r="5.5"/>
        <circle cx="${50 + 9*26}" cy="${310 - 9*26}" r="5.5"/><circle cx="${50 + 10*26}" cy="${310 - 9*26}" r="5.5"/><circle cx="${50 + 10*26}" cy="${310 - 10*26}" r="5.5"/>
      </g>
    </svg>
  `);

  const svgMatek5Coord = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 260" width="420" height="260">
      <rect width="420" height="260" fill="#ffffff"/>
      <g stroke="#e2e8f0" stroke-width="1">
        ${Array.from({length: 19}, (_, i) => `<line x1="${20 + i*20}" y1="10" x2="${20 + i*20}" y2="250"/>`).join('')}
        ${Array.from({length: 13}, (_, i) => `<line x1="10" y1="${10 + i*20}" x2="410" y2="${10 + i*20}"/>`).join('')}
      </g>
      <line x1="10" y1="170" x2="410" y2="170" stroke="#0f172a" stroke-width="2"/><line x1="200" y1="10" x2="200" y2="250" stroke="#0f172a" stroke-width="2"/>
      <g font-family="sans-serif" font-size="12" font-weight="bold" fill="#0f172a">
        <text x="400" y="164">x</text><text x="208" y="22">y</text><text x="217" y="184" font-size="11">1</text><text x="188" y="154" font-size="11">1</text>
        <circle cx="${200 - 7*20}" cy="${170 - 2*20}" r="5" fill="#dc2626"/><text x="${200 - 7*20 - 16}" y="${170 - 2*20 - 6}" fill="#dc2626">A(-7;2)</text>
        <circle cx="${200 - 1*20}" cy="${170 - 6*20}" r="5" fill="#dc2626"/><text x="${200 - 1*20 - 10}" y="${170 - 6*20 - 8}" fill="#dc2626">B(-1;6)</text>
        <circle cx="${200 + 3*20}" cy="${170 - 4*20}" r="5" fill="#dc2626"/><text x="${200 + 3*20 + 8}" y="${170 - 4*20 - 4}" fill="#dc2626">C(3;4)</text>
      </g>
    </svg>
  `);

  const svgMatek7Tri = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 220" width="420" height="220">
      <rect width="420" height="220" fill="#ffffff"/>
      <polygon points="40,180 370,180 280,55" fill="#f8fafc" stroke="#0f172a" stroke-width="2"/>
      <line x1="205" y1="205" x2="205" y2="25" stroke="#2563eb" stroke-width="2" stroke-dasharray="5,4"/>
      <line x1="205" y1="108" x2="370" y2="180" stroke="#64748b" stroke-width="1.5"/>
      <g font-family="sans-serif" font-size="13" font-weight="bold" fill="#0f172a">
        <text x="24" y="186">A</text><text x="376" y="186">B</text><text x="278" y="45">C</text><text x="190" y="196">D</text><text x="190" y="102">E</text><text x="210" y="34" fill="#2563eb">f</text>
        <text x="274" y="78" fill="#dc2626" font-size="12">130°</text><text x="210" y="172" fill="#dc2626" font-size="12">120°</text>
        <text x="255" y="173" fill="#0284c7">ε</text><text x="212" y="128" fill="#0284c7">δ</text><text x="72" y="174" fill="#0284c7">α</text><text x="330" y="175" fill="#0284c7">γ</text>
      </g>
    </svg>
  `);

  const svgMatek9Prism = "data:image/svg+xml;utf8," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180" width="420" height="180">
      <rect width="420" height="180" fill="#ffffff"/>
      <g fill="#e0f2fe" stroke="#0369a1" stroke-width="2">
        <rect x="40" y="110" width="320" height="32"/><rect x="120" y="78" width="160" height="32"/><rect x="120" y="46" width="160" height="32"/>
      </g>
      <g font-family="sans-serif" font-size="12" font-weight="bold" fill="#0f172a">
        <text x="200" y="162" text-anchor="middle">Leghosszabb él = 20 dm (1 hasáb: a × a × b)</text>
        <text x="372" y="130" fill="#dc2626">2 dm</text>
        <text x="200" y="35" text-anchor="middle" fill="#0369a1">5 db egybevágó négyzetes hasáb összeragasztva</text>
      </g>
    </svg>
  `);

  return {
    "2026_jan_8os_matek": {
      id: "2026_jan_8os_matek",
      title: "2026. január 24. – Matematika (8. évfolyam, Mat1)",
      category: "9_evfolyam",
      subject: "matek",
      year: "2026. január 24.",
      maxPoints: 50,
      durationMinutes: 45,
      questions: [
        {
          id: "m1", number: 1, topic: "Számelmélet, geometria, statisztika",
          prompt: "Határozd meg az A, B, C és D értékét!", points: 5,
          explanation: "a) A hatszög átlói: 6·(6-3)/2 = 9. b) 12 és 15 LKKT-ja: 60. c) Sorbarendezve: 3; 4; 9; 16; 18 → medián = 9. d) 2 : (8/15) = 15/4 = 3,75.",
          subquestions: [
            { id: "m1a", label: "a) A = egy szabályos hatszög átlóinak száma:", type: "text", answers: ["9"], points: 1 },
            { id: "m1b", label: "b) B = a 12 és a 15 legkisebb közös többszöröse:", type: "text", answers: ["60"], points: 1 },
            { id: "m1c", label: "c) C = a 16; 9; 18; 3; 4 számsokaság mediánja:", type: "text", answers: ["9"], points: 1 },
            { id: "m1d", label: "d) D = 2 : (8/15) értéke:", type: "text", answers: ["15/4", "3,75", "3.75", "3 3/4"], points: 2 }
          ]
        },
        {
          id: "m2", number: 2, topic: "Mértékegység-átváltás",
          prompt: "Tedd igazzá az alábbi egyenlőségeket a hiányzó mérőszámok beírásával!", points: 4,
          explanation: "a) 225 dkg. b) 2,7 dm² = 27 000 mm². c) 6300 - 3000 = 3300 mp. d) 6300 / 3600 = 1,75 óra.",
          subquestions: [
            { id: "m2a", label: "a) 3 kg - 75 dkg = _____ dkg", type: "text", answers: ["225"], points: 1 },
            { id: "m2b", label: "b) 12,4 dm² + _____ mm² = 15,1 dm²", type: "text", answers: ["27000", "27 000"], points: 1 },
            { id: "m2c", label: "c) _____ másodperc + 50 perc = 6 300 másodperc", type: "text", answers: ["3300", "3 300"], points: 1 },
            { id: "m2d", label: "d) 6 300 másodperc = _____ óra", type: "text", answers: ["1,75", "1.75", "7/4", "1 3/4"], points: 1 }
          ]
        },
        {
          id: "m3", number: 3, topic: "Kombinatorika, gráfelmélet",
          prompt: "A Kovács család Németországból (N) indulva minden szomszédos országot pontosan egyszer látogat meg (N → L → C → S → A példán kívül még 5 különböző útvonal van). Írd le az 5 betűs sorozatokat!",
          image: svgMatek3Map, points: 5,
          explanation: "A 5 helyes útvonal: NACSL, NCLSA, NLSCA, NCASL, NASCL.",
          subquestions: [
            { id: "m3_1", label: "1. további útvonal:", type: "text", answers: ["NACSL", "NCLSA", "NLSCA", "NCASL", "NASCL"], points: 1 },
            { id: "m3_2", label: "2. további útvonal:", type: "text", answers: ["NACSL", "NCLSA", "NLSCA", "NCASL", "NASCL"], points: 1 },
            { id: "m3_3", label: "3. további útvonal:", type: "text", answers: ["NACSL", "NCLSA", "NLSCA", "NCASL", "NASCL"], points: 1 },
            { id: "m3_4", label: "4. további útvonal:", type: "text", answers: ["NACSL", "NCLSA", "NLSCA", "NCASL", "NASCL"], points: 1 },
            { id: "m3_5", label: "5. további útvonal:", type: "text", answers: ["NACSL", "NCLSA", "NLSCA", "NCASL", "NASCL"], points: 1 }
          ]
        },
        {
          id: "m4", number: 4, topic: "Diagramolvasás, százalékszámítás",
          prompt: "Egy cég 15 ügyfelét kérdezte meg az elégedettségről és az ajánlásról (0–10 pont).",
          image: svgMatek4Chart, points: 5,
          explanation: "a-b) 12/15 = 80%. c) 10 ügyfél. d-e) (1+3+4+5+5)/5 = 3,6.",
          subquestions: [
            { id: "m4ab", label: "a–b) Hány százalék adott legalább 6 pontot az elégedettségre? (%)", type: "text", answers: ["80", "80%"], points: 2 },
            { id: "m4c", label: "c) Hány ügyfél adott összesen kevesebb mint 17 pontot?", type: "text", answers: ["10"], points: 1 },
            { id: "m4de", label: "d–e) A 6-ot el nem érő ajánlási pontszámok átlaga:", type: "text", answers: ["3,6", "3.6", "18/5"], points: 2 }
          ]
        },
        {
          id: "m5", number: 5, topic: "Koordináta-rendszer",
          prompt: "Adottak az A(-7; 2), B(-1; 6) és C(3; 4) pontok.",
          image: svgMatek5Coord, points: 5,
          explanation: "b) T(7; -2). d) D(-3; 0).",
          subquestions: [
            { id: "m5b", label: "a–b) Az A pont origóra vonatkozó tükörképe, T(x; y):", type: "text", answers: ["(7;-2)", "(7; -2)", "7;-2", "7; -2"], points: 2 },
            { id: "m5d", label: "c–d) Az x-tengelyen lévő D csúcs koordinátái, hogy ABCD paralelogramma legyen:", type: "text", answers: ["(-3;0)", "(-3; 0)", "-3;0", "-3; 0"], points: 3 }
          ]
        },
        {
          id: "m6", number: 6, topic: "Szöveges egyenlet",
          prompt: "Egy mesterlegény éves bére 100 tallér és egy öltözet ruha. Hét hónap után felmondott, és 20 tallért és a ruhát kapta meg. Hány tallért ér egy öltözet ruha?",
          points: 5, explanation: "(7/12)·(100 + x) = 20 + x → x = 92 tallér.",
          subquestions: [{ id: "m6a", label: "Egy öltözet ruha értéke (tallér):", type: "text", answers: ["92", "92 tallér"], points: 5 }]
        },
        {
          id: "m7", number: 7, topic: "Síkgeometria, szögszámítás",
          prompt: "Az ABC háromszögben az f egyenes az AB oldal felezőmerőlegese. Számítsd ki az ε, δ, α és γ szögeket!",
          image: svgMatek7Tri, points: 4,
          explanation: "ε = 50°, δ = 70°, α = 20°, γ = 10°.",
          subquestions: [
            { id: "m7a", label: "a) ε =", type: "text", answers: ["50", "50°"], points: 1 },
            { id: "m7b", label: "b) δ =", type: "text", answers: ["70", "70°"], points: 1 },
            { id: "m7c", label: "c) α =", type: "text", answers: ["20", "20°"], points: 1 },
            { id: "m7d", label: "d) γ =", type: "text", answers: ["10", "10°"], points: 1 }
          ]
        },
        {
          id: "m8", number: 8, topic: "Feleletválasztós vegyes feladatok",
          prompt: "Válaszd ki az egyetlen helyes válasz betűjelét!", points: 3,
          explanation: "a) 10000 - 999 = 9001 (C). b) Skatulyaelv szerint 4 (E). c) Minden szöge derékszög (D).",
          subquestions: [
            { id: "m8a", label: "a) Legkisebb ötjegyű mínusz legnagyobb háromjegyű pozitív egész:", type: "choice", options: ["(A) 1", "(B) 2", "(C) 9001", "(D) 900", "(E) 910"], answer: "(C) 9001", points: 1 },
            { id: "m8b", label: "b) Hány ember kell, hogy kettő születési hónapja ugyanarra a betűre végződjön?", type: "choice", options: ["(A) 2", "(B) 13", "(C) 7", "(D) 3", "(E) 4"], answer: "(E) 4", points: 1 },
            { id: "m8c", label: "c) Melyik állítás NEM igaz minden rombuszra?", type: "choice", options: ["(A) Minden oldala egyenlő.", "(B) Átlói merőlegesek.", "(C) Szemközti szögei egyenlők.", "(D) Minden szöge derékszög.", "(E) Van szimmetriatengelye."], answer: "(D) Minden szöge derékszög.", points: 1 }
          ]
        },
        {
          id: "m9", number: 9, topic: "Térgeometria, térfogatszámítás",
          prompt: "Öt egybevágó négyzet alapú hasábot (a × a × b) összeragasztva egy 10×10 dm alapú üvegdobozba tettünk, és 10 dm magasságig feltöltöttük vízzel.",
          image: svgMatek9Prism, points: 8,
          explanation: "a = 2 dm, b = 8 dm, víz térfogata = 1000 - 200 = 800 dm³.",
          subquestions: [
            { id: "m9a", label: "a) a = _____ dm", type: "text", answers: ["2"], points: 1 },
            { id: "m9b", label: "b) b = _____ dm", type: "text", answers: ["8"], points: 1 },
            { id: "m9c", label: "c) Hány dm³ víz van az üvegdobozban?", type: "text", answers: ["800"], points: 6 }
          ]
        },
        {
          id: "m10", number: 10, topic: "Arányosság, életkoros egyenlet",
          prompt: "Dorka, édesanyja és nagymamája életkora 2 : 9 : 14 arányú. 10 év múlva Dorka és nagymamája életkorának összege 8-cal lesz kisebb az édesanya életkorának kétszeresénél. Hány éves most a nagymama?",
          points: 6, explanation: "16x + 28 = 18x + 20 → x = 4 → 14 · 4 = 56 éves.",
          subquestions: [{ id: "m10a", label: "Dorka nagymamája most _____ éves:", type: "text", answers: ["56", "56 éves"], points: 6 }]
        }
      ]
    },

    "2026_jan_8os_magyar": {
      id: "2026_jan_8os_magyar",
      title: "2026. január 24. – Magyar nyelv (8. évfolyam, MNy1)",
      category: "9_evfolyam",
      subject: "magyar",
      year: "2026. január 24.",
      maxPoints: 50,
      durationMinutes: 45,
      questions: [
        {
          id: "h1", number: 1, topic: "Nyelvi játék, hangtan",
          prompt: "Fejtsd meg a madárnyelven írt szavakat (pl. avablavak = ablak)!", points: 1,
          explanation: "evepeve = epe, evez = ez, evemevelevet = emelet.",
          subquestions: [
            { id: "h1a", label: "evepeve =", type: "text", answers: ["epe"], points: 0.34 },
            { id: "h1b", label: "evez =", type: "text", answers: ["ez"], points: 0.33 },
            { id: "h1c", label: "evemevelevet =", type: "text", answers: ["emelet"], points: 0.33 }
          ]
        },
        {
          id: "h2", number: 2, topic: "Szókincs, magánhangzók időtartama",
          prompt: "Találj olyan szópárokat, amelyek csak egyetlen magánhangzó hosszúságában különböznek!", points: 2,
          explanation: "karok – karók; irt – írt; tör – tőr.",
          subquestions: [
            { id: "h2a", label: "felső végtagok vagy leszúrt botok:", type: "text", answers: ["karok – karók", "karok-karók", "karok - karók", "karok, karók"], points: 0.67 },
            { id: "h2b", label: "pusztít vagy lejegyzett:", type: "text", answers: ["irt – írt", "irt-írt", "irt - írt", "irt, írt"], points: 0.67 },
            { id: "h2c", label: "zúz vagy kézi szúrófegyver:", type: "text", answers: ["tör – tőr", "tör-tőr", "tör - tőr", "tör, tőr"], points: 0.66 }
          ]
        },
        {
          id: "h3", number: 3, topic: "Szólások és közmondások",
          prompt: "Párosítsd a jelentéseket a megfelelő rajz betűjelével (A–F)!",
          image: svgMagyar3, points: 4,
          explanation: "A = Ágyúval lő verébre; C = Éhes disznó makkal álmodik; E = Lapátra tesz; F = Bolhából elefántot; D = Vakok között félszemű a király.",
          subquestions: [
            { id: "h3_1", label: "• Aránytalanul nagy erőfeszítést tesz egy egyszerű feladatért.", type: "choice", options: ["A", "B", "C", "D", "E", "F"], answer: "A", points: 0.8 },
            { id: "h3_2", label: "• Mindig azzal foglalkozik, amire vágyik.", type: "choice", options: ["A", "B", "C", "D", "E", "F"], answer: "C", points: 0.8 },
            { id: "h3_3", label: "• Elküld, elbocsát egy munkahelyről.", type: "choice", options: ["A", "B", "C", "D", "E", "F"], answer: "E", points: 0.8 },
            { id: "h3_4", label: "• Apróságot felnagyít.", type: "choice", options: ["A", "B", "C", "D", "E", "F"], answer: "F", points: 0.8 },
            { id: "h3_5", label: "• Hozzá nem értők között az is érvényesül, aki keveset tud.", type: "choice", options: ["A", "B", "C", "D", "E", "F"], answer: "D", points: 0.8 }
          ]
        },
        {
          id: "h4", number: 4, topic: "Nyelvtan (hangtan, szófajok, mondatrészek)",
          prompt: "Tamási Áron: „Apám, akit Gergelynek neveztek, csak három esztendeig tudtak engemet iskolába járatni. Akkor is édesanyám feltarisnyálta az eszemet.”", points: 9,
          explanation: "iskolába, neveztek, feltarisnyálta; személyes névmás, módosítószó, főnévi igenév; állítmány, tárgy, tárgy.",
          subquestions: [
            { id: "h4a1", label: "a1) Utolsó vegyes hangrendű főnév:", type: "text", answers: ["iskolába", "iskola"], points: 1 },
            { id: "h4a2", label: "a2) Zöngésség szerinti részleges hasonulás az első mondatban:", type: "text", answers: ["neveztek"], points: 1 },
            { id: "h4a3", label: "a3) Múlt idejű, főnévből képzett, igekötős ige:", type: "text", answers: ["feltarisnyálta"], points: 1 },
            { id: "h4b1", label: "b1) „engemet” szófaja:", type: "choice", options: ["főnév", "személyes névmás", "mutató névmás", "melléknév"], answer: "személyes névmás", points: 1 },
            { id: "h4b2", label: "b2) „csak” szófaja:", type: "choice", options: ["határozószó", "igekötő", "(szóértékű) módosítószó", "kötőszó"], answer: "(szóértékű) módosítószó", points: 1 },
            { id: "h4b3", label: "b3) „járatni” szófaja:", type: "choice", options: ["főnévi igenév", "ige", "melléknévi igenév", "határozói igenév"], answer: "főnévi igenév", points: 1 },
            { id: "h4c1", label: "c1) „tudtak” mondatrésze:", type: "choice", options: ["alany", "állítmány", "tárgy", "határozó"], answer: "állítmány", points: 1 },
            { id: "h4c2", label: "c2) „járatni” mondatrésze:", type: "choice", options: ["állítmány", "tárgy", "jelző", "határozó"], answer: "tárgy", points: 1 },
            { id: "h4c3", label: "c3) „engemet” mondatrésze:", type: "choice", options: ["alany", "tárgy", "részeshatározó", "jelző"], answer: "tárgy", points: 1 }
          ]
        },
        {
          id: "h5", number: 5, topic: "Helyesírás",
          prompt: "1 = az első jó, 2 = a második jó, X = mindkettő jó, 0 = egyik sem jó!", points: 6,
          explanation: "X, 1, 2, X, 2, 1.",
          subquestions: [
            { id: "h5a", label: "a) mond | mondd", type: "choice", options: ["1", "2", "X", "0"], answer: "X", points: 1 },
            { id: "h5b", label: "b) muszáj | muszály", type: "choice", options: ["1", "2", "X", "0"], answer: "1", points: 1 },
            { id: "h5c", label: "c) megakarta beszélni | meg akarta beszélni", type: "choice", options: ["1", "2", "X", "0"], answer: "2", points: 1 },
            { id: "h5d", label: "d) két hetes | kéthetes", type: "choice", options: ["1", "2", "X", "0"], answer: "X", points: 1 },
            { id: "h5e", label: "e) igér | ígér", type: "choice", options: ["1", "2", "X", "0"], answer: "2", points: 1 },
            { id: "h5f", label: "f) mohácsi vész | Mohácsi Vész", type: "choice", options: ["1", "2", "X", "0"], answer: "1", points: 1 }
          ]
        },
        {
          id: "h6", number: 6, topic: "Rejtett igék",
          prompt: "Melyik ige rejtőzik Lackfi János versszakaiban? („Randa macska líroz / Köntör mindig falaz...”, „Séta, mint a fika...”, „Szlalom a lomozik...”)", points: 2,
          explanation: "randalíroz / köntörfalaz, sétafikál, szlalomozik.",
          subquestions: [
            { id: "h6_1", label: "Első versszak:", type: "text", answers: ["randalíroz", "köntörfalaz", "ravaszkodik"], points: 0.67 },
            { id: "h6_2", label: "Második versszak:", type: "text", answers: ["sétafikál"], points: 0.67 },
            { id: "h6_3", label: "Harmadik versszak:", type: "text", answers: ["szlalomozik"], points: 0.66 }
          ]
        },
        {
          id: "h7", number: 7, topic: "Szófajtan (kakukktojás)",
          prompt: "Válaszd ki a szófaji kakukktojást!", points: 3,
          explanation: "cselt (főnév), véli (ige), lárva (főnév).",
          subquestions: [
            { id: "h7a", label: "a) nyelt • szelt • cselt • lelt:", type: "choice", options: ["nyelt", "szelt", "cselt", "lelt"], answer: "cselt", points: 1 },
            { id: "h7b", label: "b) déli • téli • véli • égi • légi:", type: "choice", options: ["déli", "téli", "véli", "égi", "légi"], answer: "véli", points: 1 },
            { id: "h7c", label: "c) lárva • várva • tárva • járva:", type: "choice", options: ["lárva", "várva", "tárva", "járva"], answer: "lárva", points: 1 }
          ]
        },
        {
          id: "h8", number: 8, topic: "Verstan, stilisztika",
          prompt: "Oldd meg a verseléssel kapcsolatos kérdéseket!", points: 3,
          explanation: "Márta (hexameter), álom, költői kérdés.",
          subquestions: [
            { id: "h8a", label: "a) „Krisztina, _____, Tibor, Kata, Zoltán, Erzsike, Albert”", type: "choice", options: ["Anna", "Márta", "Éva", "Juli"], answer: "Márta", points: 1 },
            { id: "h8b", label: "b) Vajda János: „Hátha minden e világon, / Csak káprázat, csak egy _____?”", type: "text", answers: ["álom"], points: 1 },
            { id: "h8c", label: "c) Költői eszköz a fenti idézetben:", type: "choice", options: ["költői kérdés", "megszemélyesítés", "alliteráció", "hangutánzás"], answer: "költői kérdés", points: 1 }
          ]
        },
        {
          id: "h9", number: 9, topic: "Szövegértés (Testmozgás a középkorban)",
          prompt: "(1) A középkori emberek a mozgást a lélek gondozásába illesztették, a belső egyensúly eszközének tartották.\n(2) A lovagi nevelésben kidolgozott gyakorlata volt a hét lovagi ügyességnek.\n(3) A falusi ünnepeken a labdarúgás elődjei népszerűek voltak, noha gyakran tiltották őket. A kódexek miniatúráin gyakran ábrázolták a táncot és a labdajátékokat.\n(4) A mértéktartás mellett az intenzív sport is helyet kapott: a kolostorokban is űztek labdajátékokat.\n(5) A vadászat kiváltságnak számított, így nem mindenki vehetett részt benne.", points: 10,
          explanation: "2, 5, 1, 4; előnyben részesítés; Hamis, Igaz, Hamis, Hamis; Ép testben ép lélek; tánc és labdajáték.",
          subquestions: [
            { id: "h9a1", label: "a1) „A testmozgás kidolgozott gyakorlata”:", type: "choice", options: ["1.", "2.", "3.", "4.", "5."], answer: "2.", points: 0.5 },
            { id: "h9a2", label: "a2) „A vadászat nem mindenkié”:", type: "choice", options: ["1.", "2.", "3.", "4.", "5."], answer: "5.", points: 0.5 },
            { id: "h9a3", label: "a3) „Testmozgás a belső egyensúly érdekében”:", type: "choice", options: ["1.", "2.", "3.", "4.", "5."], answer: "1.", points: 0.5 },
            { id: "h9a4", label: "a4) „Mértéktartás és intenzív sport”:", type: "choice", options: ["1.", "2.", "3.", "4.", "5."], answer: "4.", points: 0.5 },
            { id: "h9b", label: "b) Mit jelent a „preferálás”?", type: "choice", options: ["elítélés", "előnyben részesítés", "betiltás", "elfelejtés"], answer: "előnyben részesítés", points: 1 },
            { id: "h9c", label: "c) A labdarúgás már a középkorban is osztatlan népszerűségnek örvendett.", type: "choice", options: ["Igaz", "Hamis"], answer: "Hamis", points: 1 },
            { id: "h9d", label: "d) A test és lélek harmóniáját célozta a tudatos mozgás.", type: "choice", options: ["Igaz", "Hamis"], answer: "Igaz", points: 1 },
            { id: "h9e", label: "e) A kolostorokban nem folytattak sporttevékenységet.", type: "choice", options: ["Igaz", "Hamis"], answer: "Hamis", points: 1 },
            { id: "h9f", label: "f) A mértékletesség az intenzív tevékenységeket is kiszorította.", type: "choice", options: ["Igaz", "Hamis"], answer: "Hamis", points: 1 },
            { id: "h9g", label: "g) Közmondásunk a test és lélek egyensúlyáról:", type: "text", answers: ["Ép testben ép lélek", "Ép testben ép lélek."], points: 1 },
            { id: "h9h", label: "h) Mely két mozgásformát ábrázolják a kódexek?", type: "text", answers: ["tánc és labdajáték", "tánc, labdajáték", "táncot és labdajátékokat"], points: 2 }
          ]
        },
        {
          id: "h10", number: 10, topic: "Szövegalkotás (érvelő fogalmazás)",
          prompt: "Írj 10–12 mondatos érvelő fogalmazást a filmek feliratozásának és szinkronizálásának előnyeiről és hátrányairól! Szőj bele egy saját élményt is!",
          points: 10, isEssay: true,
          explanation: "Tartalom: 3p, Szerkezet: 2p, Nyelvhelyesség: 3p, Helyesírás: 2p."
        }
      ]
    }
  };
})();
