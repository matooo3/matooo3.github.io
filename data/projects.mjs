// Public display IDs keep private repository paths out of links and search.
export const projectKey = project => project.id || project.repo || project.name;

export const projects = [
  {
    "repo": "MyLifeGraph/MyLifeGraph",
    "name": "MyLifeGraph",
    "category": "apps",
    "tags": [
      "Flutter",
      "Dart",
      "Python"
    ],
    "description": "Ein persönlicher Begleiter für Tagesplanung, Gewohnheiten und Fokus. Verbindet tägliche Check-ins mit einem klaren Blick auf den eigenen Alltag.",
    "featured": true,
    "visual": "life",
    "label": "Alltag, mit mehr Klarheit.",
    "detail": "Mobile-first Coaching-App mit Flutter, FastAPI und Supabase. Der Gastmodus macht das Produkt ohne Konto erlebbar; Planung und Hinweise basieren auf expliziten Eingaben.",
    "demo": "https://my-life-graph-mu.vercel.app",
    "demoLabel": "App öffnen",
    "featureOrder": 1
  },
  {
    "repo": "matooo3/Pencil2Pixel",
    "name": "Pencil2Pixel",
    "category": "ai",
    "tags": [
      "Python",
      "JavaScript",
      "Generative AI"
    ],
    "description": "Von der ersten Skizze zum KI-generierten Bild. Ein Zeichen-Canvas trifft auf Prompts, Bildstile und kreative Experimente.",
    "featured": true,
    "visual": "pencil",
    "label": "Eine Skizze. Neue Möglichkeiten.",
    "detail": "Im Browser zeichnen, einen Prompt ergänzen und mit dem Python-Backend Bilder erzeugen. Pinsel, Radierer, Undo/Redo und anpassbare Generierungsparameter gehören zum Projekt.",
    "featureOrder": 9
  },
  {
    "repo": "matooo3/NutriPilot",
    "name": "NutriPilot",
    "category": "apps",
    "tags": [
      "JavaScript",
      "Meal Planning"
    ],
    "description": "Persönliche Wochenpläne fürs Essen, passende Einkaufslisten und die nächsten Mahlzeiten auf einen Blick. Auch bekannt als V&M Fuel.",
    "featured": true,
    "visual": "nutri",
    "label": "Gute Ernährung. Gut geplant.",
    "demo": "archiv/landingPage.html",
    "demoLabel": "Projektwebsite",
    "detail": "Ein Ernährungsprojekt rund um persönliche Präferenzen, Wochenplanung und Einkaufslisten. Die ursprüngliche V&M-Fuel-Projektwebsite bleibt im Archiv erreichbar.",
    "featureOrder": 2
  },
  {
    "id": "speech-to-text",
    "name": "Yapp AI",
    "category": "ai",
    "tags": [
      "Java",
      "C#",
      "Speech-to-Text"
    ],
    "description": "Sprechen statt tippen: native Spracheingabe für Windows und Android, mit separater Aufnahme und Transkription von Meetings.",
    "featured": true,
    "visual": "yapp",
    "label": "Gedanken werden Text.",
    "private": true,
    "detail": "Ein natives Entwicklungsprojekt mit Mikrofon-Overlay, Diktierverlauf und konfigurierbaren Sprachanbietern. Die Gerätevalidierung ist noch Teil der Entwicklung.",
    "featureOrder": 4
  },
  {
    "repo": "BeMaMaJa-Search-Engine/BeMaMaJa-Search-Engine",
    "name": "Tübingen Search Engine",
    "category": "ai",
    "tags": [
      "Python",
      "Streamlit",
      "Information Retrieval"
    ],
    "description": "Eine Suchmaschine für Webseiten rund um Tübingen: Crawling, Indexierung und Ranking als gemeinsames Uni-Projekt.",
    "detail": "Entstanden im Kurs Modern Search Engines. Eine Pipeline verarbeitet Webseiten zu einem durchsuchbaren Index und stellt die Ergebnisse über eine Streamlit-Oberfläche bereit.",
    "featured": true,
    "visual": "search",
    "featureOrder": 7
  },
  {
    "repo": "matooo3/RepCounter",
    "name": "RepCounter",
    "category": "apps",
    "tags": [
      "JavaScript",
      "Fitness"
    ],
    "description": "Wiederholungen zählen, Trainingszeit messen und beim Satz bleiben. Eines meiner ersten Web- und Android-Projekte.",
    "demo": "archiv/RepCounter/index.html",
    "demoLabel": "App öffnen",
    "download": "https://www.webintoapp.com/store/176968",
    "featured": true,
    "visual": "reps",
    "featureOrder": 12
  },
  {
    "id": "chest-x-ray",
    "name": "Zero-Shot Chest X-Ray",
    "category": "ai",
    "tags": [
      "Python",
      "Vision-Language Models",
      "Zero-Shot Learning"
    ],
    "description": "Welche Befunde erkennen Vision-Language-Modelle ohne aufgabenspezifisches Training? Vergleich von BioMedCLIP und MedCLIP mit verschiedenen Prompt-Strategien auf Thorax-Röntgenbildern.",
    "private": true,
    "featured": true,
    "visual": "cxr",
    "featureOrder": 5,
    "detail": "Forschungsprojekt zur Zero-Shot-Multi-Label-Klassifikation mit BioMedCLIP und MedCLIP auf CheXpert, NIH ChestX-ray14 und PadChest. Wir verglichen positive und negative Prompts, LLM-generierte Beschreibungen und kombinierte Strategien. Die Auswertung zeigt: Der Nutzen einer Prompt-Strategie hängt stark von Modell und Datensatz ab."
  },
  {
    "id": "agent-ui",
    "name": "Agent UI",
    "category": "web",
    "tags": [
      "TypeScript",
      "Web UI"
    ],
    "description": "Eine zentrale Oberfläche für verschiedene KI-Agenten: Projekte, Chats und Agenten-Teams auf dem eigenen Server – im Browser und auf Android.",
    "private": true,
    "featured": true,
    "visual": "codex",
    "featureOrder": 3,
    "detail": "Agent UI verbindet Codex, Claude Code, Grok und Antigravity in einer Oberfläche. Eigene Agentenprofile, Team- und Gruppenchats, Spracheingabe und eigene API-Verbindungen ergänzen die Projektverwaltung. Die Vorschau zeigt weiterhin eine illustrative Demo mit Beispieldaten."
  },
  {
    "repo": "matooo3/card-manager",
    "name": "Card Manager",
    "category": "apps",
    "tags": [
      "JavaScript",
      "Local Storage"
    ],
    "description": "Eine Demo für Fitness- und QR-Karten. Bilder lassen sich benennen, lokal im Browser speichern und wieder aufrufen.",
    "demo": "archiv/card-manager/index.html",
    "demoLabel": "App öffnen",
    "visual": "cards"
  },
  {
    "repo": "matooo3/Gem-calculator-coc-",
    "name": "Gem Calculator",
    "category": "apps",
    "tags": [
      "JavaScript",
      "Clash of Clans"
    ],
    "description": "Magische Items vergleichen: Welcher Kauf spart die meiste Zeit pro eingesetztem Gem?",
    "demo": "archiv/gemCalculator/index.html",
    "demoLabel": "Rechner öffnen",
    "download": "https://www.webintoapp.com/store/183552",
    "visual": "gems"
  },
  {
    "repo": "zaryar/AquaDefender",
    "name": "AquaDefender",
    "category": "games",
    "tags": [
      "C#",
      "2D Game"
    ],
    "description": "Auf einer Insel gegen Piratenwellen bestehen, Beute sammeln und Ausrüstung verbessern. Das Ziel: ein Schiff bauen und entkommen.",
    "featured": true,
    "visual": "aqua",
    "featureOrder": 10,
    "demo": "https://kozlowskixy.itch.io/aquadefender",
    "demoLabel": "Spiel testen"
  },
  {
    "id": "hockey-rl",
    "name": "Hockey RL Agents",
    "category": "ai",
    "tags": [
      "Python",
      "Reinforcement Learning",
      "Soft Actor-Critic"
    ],
    "description": "Entwicklung und Training von Reinforcement-Learning-Agenten, die in einer vorgegebenen Hockey-Umgebung gegen andere Agenten antreten. Abschluss war eine Competition zwischen den Teams.",
    "detail": "Mein Beitrag im Team: ein Agent mit Soft Actor-Critic (SAC), Training gegen einen Pool verschiedener Gegner und Benchmarks zum Vergleich der Modelle. Der trainierte Agent trat in der abschließenden Competition gegen die Agenten anderer Teams an.",
    "private": true,
    "featured": true,
    "visual": "hockey",
    "featureOrder": 8
  },
  {
    "id": "3d-reconstruction",
    "name": "3D-Rekonstruktion mit Gaussian Splatting",
    "category": "ai",
    "tags": [
      "Python",
      "PyTorch",
      "3D Gaussian Splatting"
    ],
    "description": "Teamprojekt zur 3D-Rekonstruktion aus mehreren kalibrierten Kamerabildern. Ein neuronales Modell erzeugt eine 3D-Szene mit Gaussian Splatting, aus der sich neue Ansichten rendern lassen.",
    "detail": "Im Projekt entwickelten wir eine Pipeline, die Bildmerkmale mehrerer Kameras zusammenführt und daraus eine maßstabsgetreue 3D-Darstellung von Objekten und ihrer Umgebung vorhersagt. Dazu gehörten Modelltraining, Rendering aus neuen Blickwinkeln und die Bewertung der Rekonstruktionsqualität.",
    "private": true,
    "featured": true,
    "visual": "reconstruction",
    "featureOrder": 6
  },
  {
    "repo": "matooo3/matooo3.github.io",
    "name": "Dieses Portfolio",
    "category": "web",
    "tags": [
      "HTML",
      "CSS",
      "JavaScript"
    ],
    "description": "Meine Projekte, Interessen und Entwicklung an einem Ort. Die ursprüngliche Website lebt vollständig im Archiv weiter.",
    "demo": "archiv/",
    "demoLabel": "Alte Version öffnen",
    "visual": "portfolio"
  },
  {
    "name": "Eieruhr",
    "category": "apps",
    "tags": [
      "JavaScript",
      "Mini-Projekt"
    ],
    "description": "Ein unkomplizierter Fünf-Minuten-Timer. Ein kleines Experiment aus der ersten Portfolio-Version.",
    "demo": "archiv/Egg/index.html",
    "demoLabel": "Timer öffnen",
    "visual": "egg"
  },
  {
    "name": "Connect App",
    "category": "apps",
    "tags": [
      "JavaScript",
      "PWA"
    ],
    "description": "RepCounter, Gem Calculator, Card Manager und Eieruhr über eine gemeinsame Oberfläche öffnen.",
    "demo": "archiv/connect/index.html",
    "demoLabel": "App öffnen",
    "featured": true,
    "visual": "connect",
    "featureOrder": 11
  },
  {
    "name": "Routing Template",
    "category": "web",
    "tags": [
      "JavaScript",
      "ES Modules"
    ],
    "description": "Ein kleines Beispiel für modulares Routing mit einer Start-, Info- und Einstellungsseite.",
    "demo": "archiv/routing-example/index.html",
    "demoLabel": "Demo öffnen",
    "visual": "routing"
  },
  {
    "name": "Campfire Startpage",
    "category": "web",
    "tags": [
      "HTML",
      "CSS",
      "Video"
    ],
    "description": "Ein früher Startseiten-Entwurf mit Lagerfeuer-Video aus meinem ursprünglichen Repository.",
    "demo": "archiv/startingPage.html",
    "demoLabel": "Entwurf öffnen",
    "visual": "campfire"
  }
];

export const categoryLabels = { all: 'Alle', apps: 'Apps & Tools', ai: 'KI & Forschung', web: 'Web', games: 'Games', learning: 'Studium' };
