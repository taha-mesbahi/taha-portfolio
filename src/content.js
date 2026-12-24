/* Tous les textes du site, en français et en anglais. Ils servent à la page, aux données structurées et aux fichiers pour les IA. */

export const TRANSLATIONS = {
  fr: {
    role: "Lead Software Engineer & Technical Product Owner",
    subtitle: "Ingénieur INSA Rouen Normandie. Je pars du besoin métier, je conçois le système, j’écris le code et je le suis en production. Je parle français, anglais et arabe.",
    availability: "En poste chez IDEA Informatique",
    viewProjects: "Voir les projets",
    downloadCV: "CV en anglais",
    stack: "Compétences",
    experience: "Parcours",
    selectedWork: "Projets",
    education: "Formation",
    certifications: (n) => `${n} certifications et formations`,
    moreCerts: (n) => `${n} de plus`,
    validUntil: (y) => `valable jusqu’en ${y}`,
    openSource: "Open source",
    viewCode: "Voir le code",
    viewSite: "Ouvrir le site",
    viewApp: "App d’origine",
    more: (n) => (n > 1 ? `${n} points de plus` : 'Un point de plus'),
    less: 'Réduire',
    waiting: "Chargement des projets",
    contactTitle: "Contact",
    nav: { profile: "Profil", openSource: "Open source", sites: "Sites", work: "Projets", exp: "Parcours", stack: "Compétences", contact: "Contact" }
  },
  en: {
    role: "Lead Software Engineer & Technical Product Owner",
    subtitle: "INSA Rouen Normandie graduate. I start from the business problem, design the system, write the code and look after it in production. I speak French, English and Arabic.",
    availability: "Currently at IDEA Informatique",
    viewProjects: "View Projects",
    downloadCV: "Resume",
    stack: "Skills",
    experience: "Experience",
    selectedWork: "Projects",
    education: "Education",
    certifications: (n) => `${n} certifications and courses`,
    moreCerts: (n) => `${n} more`,
    validUntil: (y) => `valid until ${y}`,
    openSource: "Open source",
    viewCode: "View code",
    viewSite: "Open the site",
    viewApp: "Original app",
    more: (n) => (n > 1 ? `${n} more points` : 'One more point'),
    less: 'Show less',
    waiting: "Loading projects",
    contactTitle: "Contact",
    nav: { profile: "Profile", openSource: "Open source", sites: "Websites", work: "Projects", exp: "Experience", stack: "Skills", contact: "Contact" }
  }
};

export const getProfile = (lang) => ({
  name: "Taha Mesbahi",
  title: TRANSLATIONS[lang].role,
  subtitle: TRANSLATIONS[lang].subtitle,
  location: "Montpellier, France",
  email: "tahamesbahi123@gmail.com",
  phone: "+33 6 99 72 31 51",
  whatsapp: "33699723151",
  linkedin: "https://www.linkedin.com/in/tahamesbahi",
  github: "https://github.com/taha-mesbahi",
  cvUrl: `${import.meta.env.BASE_URL}cv/Taha-Mesbahi-Resume.pdf`
});

export const getExperiences = (lang) => {
    const isEn = lang === 'en';
    return [
      {
        company: "IDEA Informatique", shape: "register", year: 2026,
        logo: "logos/idea-informatique.webp", wide: true,
        link: "https://www.idea-informatique.fr/",
        role: "Lead Software Engineer & Technical Product Owner",
        period: isEn ? "Oct. 2026 — Today" : "Oct. 2026 — Aujourd’hui",
        location: "Montpellier",
        bullets: isEn ? [
          "Lead NF525 compliance, the French fiscal standard for point of sale, for a 35-year-old business application, up to audit and certification preparation.",
          "Build Hélios Caisse, a cross-platform point of sale for many registers and stores, fully centralized (React Native, TypeScript, Swift, Node.js).",
          "Build Hélios Pulse, which monitors many sites and customers from one place, with Grafana, Prometheus, Loki, Tempo and OpenTelemetry.",
          "Product: strategy, roadmap, architecture and development lead.",
          "Data: Oracle 19c, PL/SQL, RMAN, SQLite, MariaDB, ETL and synchronization.",
          "Security: OWASP ASVS hardening, TLS, OAuth 2.0, RBAC, ECDSA P-256 and Ed25519 signatures, AES-256, secrets management.",
          "Electronic invoicing: Factur-X, EN 16931, PDF/A-3, e-reporting, Microsoft Entra ID and Graph.",
          "Infrastructure and quality: Oracle Cloud, Docker, Traefik, Playwright and Postman tests, disaster recovery plans.",
          "Retail hardware and traceability: ESC/POS, HID, EAN/GTIN, GS1 DataMatrix, food traceability."
        ] : [
          "Mise en conformité NF525 d’un logiciel métier vieux de 35 ans, avec toute sa complexité, jusqu’à la préparation des audits et de la certification.",
          "Développement d’Hélios Caisse : un encaissement multiplateforme, multi-caisses et multi-magasins, entièrement centralisé (React Native, TypeScript, Swift, Node.js).",
          "Développement d’Hélios Pulse : la supervision de plusieurs sites et clients au même endroit, avec Grafana, Prometheus, Loki, Tempo et OpenTelemetry.",
          "Produit : stratégie, feuille de route, architecture et pilotage du développement.",
          "Données : Oracle 19c, PL/SQL, RMAN, SQLite, MariaDB, ETL et synchronisation.",
          "Sécurité : durcissement OWASP ASVS, TLS, OAuth 2.0, RBAC, signatures ECDSA P-256 et Ed25519, AES-256, gestion des secrets.",
          "Facturation électronique : Factur-X, EN 16931, PDF/A-3, e-reporting, Microsoft Entra ID et Graph.",
          "Infrastructure et qualité : Oracle Cloud, Docker, Traefik, tests Playwright et Postman, plans de reprise d’activité.",
          "Matériel et traçabilité : ESC/POS, HID, EAN/GTIN, GS1 DataMatrix, traçabilité alimentaire."
        ],
        tags: ["Lead", "Product", "POS", isEn ? "Fiscal compliance" : "Conformité fiscale"]
      },
      {
        company: "MS Food (Foodeo)", shape: "kiosk", year: 2026,
        logo: null,
        link: null,
        role: isEn
          ? "Digital Transformation Engineer & Full-Stack Developer"
          : "Ingénieur Transformation Numérique & Développeur Full-Stack",
        period: isEn ? "July 2025 — Aug. 2026" : "Juil. 2025 — Août 2026",
        location: isEn ? "Multi-site — Normandie / Île-de-France (apprenticeship from Apr. to Aug. 2026)" : "Multi-site — Normandie / Île-de-France (en alternance d’avril à août 2026)",
        bullets: isEn ? [
          "Led the end-to-end digital transformation of a multi-brand restaurant ecosystem, with more than 40 fast-food restaurants equipped in France.",
          "Designed and developed the FOODEO ecosystem: Android POS and kiosks, Windows KDS, web ordering, back-office tools, digital menus and operational dashboards.",
          "Developed Planet Track Food for HACCP traceability, including temperature monitoring, checklists, history, reports and offline-capable local storage.",
          "Built FOODEO MR Configurator with Electron/Node.js to standardize restaurant menus, branding, product assets and configurations across POS, kiosks, KDS and websites.",
          "Developed MyLight’s Update for Android and Windows fleet management, device inventory, heartbeat monitoring and remote deployments using Firebase/Firestore and SHA-256 integrity verification.",
          "Managed requirements, architecture, development, testing, releases, deployment, technical documentation and user training across multiple restaurant brands.",
          "Offline-first architecture: local storage (Room/SQLite), delayed synchronization, multi-tenant versioned master data, and service continuity when the network drops.",
          "Security and IoT: VLANs, RBAC, hardening, CVE analysis, Bluetooth sensors (BLE, Tuya) and ESC/POS printing."
        ] : [
          "Pilotage de bout en bout de la transformation numérique d’un écosystème de restauration multi-enseignes, avec plus de 40 fast-foods équipés en France.",
          "Conception et développement de l’écosystème FOODEO : POS et bornes Android, KDS Windows, commande web, backoffices, cartes digitales et tableaux de bord opérationnels.",
          "Développement de Planet Track Food pour la traçabilité HACCP : relevés de températures, checklists, historiques, rapports et fonctionnement local hors ligne.",
          "Développement de FOODEO MR Configurator sous Electron/Node.js pour standardiser menus, identité visuelle, photos produits et configurations entre POS, bornes, KDS et sites web.",
          "Développement de MyLight’s Update pour la gestion du parc Android/Windows, l’inventaire, le heartbeat et les déploiements à distance via Firebase/Firestore avec vérification SHA-256.",
          "Gestion du recueil des besoins, de l’architecture, du développement, des tests, des releases, du déploiement, de la documentation technique et de la formation des utilisateurs.",
          "Architecture hors ligne d’abord : stockage local (Room/SQLite), synchronisation différée, référentiel multi-tenant versionné et continuité de service en cas de coupure réseau.",
          "Sécurité et IoT : VLAN, RBAC, durcissement, analyse de CVE, sondes Bluetooth (BLE, Tuya) et impression ESC/POS."
        ],
        tags: ["Digital Transformation", "Full-Stack", "Android", "Firebase", "HACCP", "Product"]
      },{
  company: "Jdepann&Go", shape: "truck", year: 2026,
  logo: "logos/jdepann-go.jpg",
  link: "https://www.jdepannandgo.fr/", // Update if different
  role: isEn ? "Director of IT Operations & Lead Developer" : "Directeur des Opérations IT & Développeur Lead",
  period: isEn ? "Jan. 2026 — Apr. 2026" : "Janv. 2026 — Avr. 2026",
  location: isEn ? "Paris (hybrid)" : "Paris (hybride)",
  bullets: isEn ? [
    "Developed 'MyAssist' (Flutter/Node.js): Dispatch platform with real-time SOS alerts and 'first-click-wins' logic.",
    "Cloud Architecture: Built a serverless backend on GCP (Cloud Run, Functions Gen2, Firestore) with Twilio & Mapbox.",
    "AI & Automation: Implemented OpenAI-powered OCR for license plates and automated vehicle identification (RegCheck).",
    "IT Ops & Security: Network deployment, Windows hardening (GPO), Tailscale Mesh VPN, and EDR implementation.",
    "Growth & Strategy: Managed Google Ads campaigns and expanded partner network to 700+ recovery professionals."
  ] : [
    "Conception et développement de 'MyAssist' (Flutter/Node.js) : plateforme de dispatch SOS et gestion de flotte.",
    "Architecture Cloud : Backend serverless sur GCP (Cloud Run, Functions Gen2, Firestore) avec intégrations Twilio et Mapbox.",
    "IA & Automatisation : Implémentation d'OCR (OpenAI) pour plaques d'immatriculation et identification véhicule via RegCheck.",
    "IT Ops & Sécurité : Déploiement réseau, durcissement Windows (GPO), VPN Mesh (Tailscale) et mise en place EDR.",
    "Stratégie & Croissance : Pilotage des campagnes Google Ads et extension du réseau à +700 dépanneurs (IDF/Normandie)."
  ],
  tags: ["Full-Stack", "GCP", "Security", "Product", "Ops"]
},{
        company: "Fnac Darty", shape: "network", year: 2025,
        logo: "logos/fnacdarty.jpeg",
        link: "https://www.fnacdarty.com/",
        role: isEn ? "Network & Systems Deployment Engineer" : "Ingénieur Déploiement Réseau & Systèmes",
        period: isEn ? "Aug. 2025 — Sept. 2025" : "Août 2025 — Sept. 2025",
        location: isEn ? "Rouen (on site, freelance)" : "Rouen (sur site, indépendant)",
        bullets: isEn ? [
            "Opened the DARTY Rouen Docks 76 store: site survey, Cat6A cabling, 100% Fluke DSX certification and handover files.",
            "Network security: deny-all by default, minimal ACLs, VLAN segmentation, 802.1X.",
            "LAN and Wi-Fi: PoE switches, SFP+ trunks, about 10 access points, channel plan and coverage check.",
            "Store equipment: network printers, payment terminals, sales and after-sales desks, tested end to end."
        ] : [
            "Ouverture du magasin DARTY Rouen Docks 76 : pré-visite, câblage Cat6A, certification 100 % au Fluke DSX et dossiers de recette.",
            "Sécurité réseau : tout interdit par défaut, ACL minimales, segmentation VLAN, 802.1X.",
            "LAN et Wi-Fi : switches PoE, trunks SFP+, une dizaine de bornes, plan de canaux et validation de la couverture.",
            "Équipements du magasin : imprimantes réseau, terminaux de paiement, postes de vente et de SAV, testés de bout en bout."
        ],
        tags: ["Network", "SysAdmin", "Security"]
      },
      {
        company: "Ampere (Renault Group)", shape: "motor", year: 2025,
        logo: "logos/ampere-renault.png",
        link: "https://www.ampere.cars/",
        role: isEn ? "Apprentice Data Engineer & Full-Stack" : "Apprenti ingénieur Data & Full-Stack",
        period: isEn ? "Sept. 2023 — June 2025" : "Sept. 2023 — Juin 2025",
        location: isEn ? "Cléon (hybrid)" : "Cléon (hybride)",
        bullets: isEn ? [
            "Real-time KPI dashboards (BigQuery, Looker, Spotfire): restocking 37% faster, 80% fewer errors, about 15 hours saved per week and per team, over €130K saved per year.",
            "Rotor defect analysis on electric motor lines (PLC, OPC UA, dielectric tests): equipment availability up from 54% to 92%.",
            "Moved workshop stock from Excel and AppSheet to a secure web WMS with SSO and roles (Node.js, PHP, MySQL, Vue.js).",
            "Industrial security: critical vulnerability found and fixed, and automated ESD alerts (Python, Selenium) that led to ESD compliance in December 2024."
        ] : [
            "Tableaux de bord en temps réel (BigQuery, Looker, Spotfire) : réapprovisionnement 37 % plus rapide, 80 % d’erreurs en moins, environ 15 heures gagnées par semaine et par équipe, plus de 130 k€ économisés par an.",
            "Analyse des défauts rotor sur les lignes de moteurs électriques (automates, OPC UA, tests diélectriques) : disponibilité des équipements passée de 54 % à 92 %.",
            "Passage des stocks d’ateliers d’Excel et AppSheet à une plateforme web WMS sécurisée, avec SSO et rôles (Node.js, PHP, MySQL, Vue.js).",
            "Cybersécurité industrielle : vulnérabilité critique trouvée et corrigée, alertes ESD automatisées (Python, Selenium) ayant mené à la conformité ESD en décembre 2024."
        ],
        tags: ["Data", "Industrie 4.0", "Full-Stack", "Cyber"]
      },
      {
        company: "8th Sense Group", shape: "container", year: 2024,
        logo: "logos/8thsensegrp.png",
        link: "https://8thsensegroup.ca/",
        role: isEn ? "Sales Representative (Commodities)" : "Sales Representative — Commerce",
        period: isEn ? "Nov. 2022 — Feb. 2024" : "Nov. 2022 — Févr. 2024",
        location: isEn ? "Canada (remote)" : "Canada (à distance)",
        bullets: isEn ? [
            "International trade negotiations, NCNDA, Letters of Credit.",
            "Due diligence (KYC/AML) and risk mitigation."
        ] : [
            "Négoce international, gestion NCNDA, LC/LOC.",
            "Due diligence (KYC/AML) et gestion des risques."
        ],
        tags: ["Commerce", "Compliance", "International"]
      },
      {
        company: "IM Discounts", shape: "pallet", year: 2023,
        logo: "logos/im-discounts.svg",
        link: "https://www.im-discounts-normandie.fr/",
        role: isEn ? "IT Logistics Project Engineer" : "Ingénieur Projet Logistique-IT",
        period: isEn ? "July 2023 — Nov. 2023" : "Juil. 2023 — Nov. 2023",
        location: "Canteleu",
        bullets: isEn ? [
            "Developed 'Stock Pro', a SaaS CRM, WMS and ERP for food wholesalers: products, stock, suppliers, customers, deliveries, invoicing, taxes and staff.",
            "+32% operational efficiency via automation."
        ] : [
            "Développement de Stock Pro, un SaaS CRM, WMS et ERP pour grossistes alimentaires : produits, stocks, fournisseurs, clients, livraisons, facturation, taxes et personnel.",
            "+32% d’efficacité opérationnelle."
        ],
        tags: ["SaaS", "WMS", "ERP"]
      },
      {
        company: "Planet Of Morocco", shape: "laptop", year: 2022,
        logo: "logos/planetofmorocco.png",
        link: "https://planetofmorocco.com",
        role: isEn ? "Web Marketing Manager / Dev" : "Web Marketing Manager / Dev Web",
        period: isEn ? "Dec. 2021 — June 2022 (internship)" : "Déc. 2021 — Juin 2022 (stage)",
        location: "Fès, Maroc",
        bullets: isEn ? ["WordPress showcase site, Instagram funnel automation."] : ["Site vitrine WordPress, automatisation funnel Instagram."],
        tags: ["Web", "Marketing"]
      },
      {
        company: "AMA Détergents", shape: "bottles", year: 2021,
        logo: "logos/amadetergent.jpg",
        link: "https://enosis.ma/histoire/",
        role: isEn ? "Junior Quality Engineer" : "Ingénieur Qualité Junior",
        period: isEn ? "July — Sept. 2021 (internship)" : "Juil. — Sept. 2021 (stage)",
        location: "El Jadida",
        bullets: isEn ? ["Production line supervision, PLC Siemens PCS7."] : ["Supervision ligne poudre, PLC Siemens PCS7."],
        tags: ["Qualité", "PLC", "Industrie"]
      }
    ];
};

export const getOpenSource = (lang) => {
  const isEn = lang === 'en';
  return [
    {
      name: "Silex",
      url: "https://github.com/taha-mesbahi/silex",
      object: "flint",
      description: isEn
        ? "A local AI engine for Apple Silicon Macs, written from scratch in Rust and Metal. It can run a 30B model in 6.2 GiB of memory instead of 16.3, at the cost of speed. The measurements are public."
        : "Un moteur d’IA locale pour Mac Apple Silicon, écrit de zéro en Rust et Metal. Il peut faire tourner un modèle 30B dans 6,2 Gio de mémoire au lieu de 16,3, au prix de la vitesse. Les mesures sont publiques.",
      stack: ["Rust", "Metal", "LLM"]
    },
    {
      name: "Qufla",
      url: "https://github.com/taha-mesbahi/qufla",
      site: isEn ? "https://taha-mesbahi.github.io/qufla/" : "https://taha-mesbahi.github.io/qufla/fr/",
      object: "qufla",
      description: isEn
        ? "A free app for Mac, Windows and Linux that encrypts a file before you send it. The other person opens it in a browser, with nothing to install. Written in Rust on the open age format, it locks 1 GiB in 0.56 s, almost twice as fast as the original tool. The measurements are public. The code has not been audited yet."
        : "Une app gratuite pour Mac, Windows et Linux qui chiffre un fichier avant l’envoi. L’autre personne l’ouvre dans son navigateur, sans rien installer. Écrite en Rust sur le format ouvert age, elle verrouille 1 Gio en 0,56 s, presque deux fois plus vite que l’outil d’origine. Les mesures sont publiques. Le code n’a pas encore été audité.",
      stack: ["Rust", "Tauri", "Swift", "ML-KEM"]
    },
    {
      name: "Ronde",
      url: "https://github.com/taha-mesbahi/ronde",
      site: isEn ? "https://taha-mesbahi.github.io/ronde/" : "https://taha-mesbahi.github.io/ronde/fr/",
      object: "ronde",
      description: isEn
        ? "A free antivirus for the Mac, written in Rust. It looks for viruses, ransomware and spyware, watches over the Mac between two rounds, and says in plain words what to do. Engines find, fixed rules decide, and an AI on your own Mac can only explain. The measurements are public. No independent laboratory has tested it yet."
        : "Un antivirus gratuit pour Mac, écrit en Rust. Il cherche les virus, les rançongiciels et les logiciels espions, veille entre deux rondes, et dit en mots simples quoi faire. Des moteurs cherchent, des règles fixes décident, et une IA installée sur votre Mac peut seulement expliquer. Les mesures sont publiques. Aucun laboratoire indépendant ne l’a encore testé.",
      stack: ["Rust", "YARA-X", "ClamAV", "macOS"]
    },
    {
      name: "Before You Ship",
      url: "https://github.com/taha-mesbahi/before-you-ship",
      object: "gate",
      description: isEn
        ? "A strict release gate for developers and their coding agents. It turns 20 public failures into checks. What could not be checked is not a pass."
        : "Un contrôle strict avant mise en production, pour les développeurs et leurs agents IA. Il transforme 20 pannes publiques en vérifications. Ce qui n’a pas pu être vérifié n’est pas validé.",
      stack: ["Node.js", "OWASP ASVS", "OSV", "CISA KEV"]
    },
    {
      name: "BitBridge",
      url: "https://github.com/taha-mesbahi/bitbridge",
      object: "bridge",
      description: isEn
        ? "A Mac installer that opens BitLocker drives in Finder, read-only. Built on anylinuxfs. The recovery key stays in the macOS Keychain."
        : "Un installeur Mac qui ouvre les disques BitLocker dans le Finder, en lecture seule. Il s’appuie sur anylinuxfs. La clé de récupération reste dans le trousseau macOS.",
      stack: ["macOS", "Shell", "AppleScript"]
    },
    {
      name: isEn ? "AirCard for Mac, the French guide" : "AirCard pour Mac, le guide français",
      url: "https://github.com/taha-mesbahi/aircard-mac-fr",
      site: "https://taha-mesbahi.github.io/aircard-mac-fr/",
      app: "https://github.com/Mak5er/AirCard",
      description: isEn
        ? "AirCard is a free Mac app by Mak5er that changes how the cards already in Apple Wallet look. I designed and built the French site that explains how to install and use it, without a single dependency."
        : "AirCard est l’app Mac gratuite de Mak5er qui change l’apparence des cartes déjà présentes dans Apple Wallet. J’ai conçu et développé le site en français qui explique comment l’installer et s’en servir, sans aucune dépendance.",
      stack: ["HTML", "CSS", "SEO"],
      captures: {
        app: isEn ? "The AirCard Mac app, with a black American Express design, in light and dark mode" : "L’app AirCard sur Mac, avec un visuel American Express noir, en mode clair et en mode sombre",
        slide: isEn ? "Compare light and dark mode" : "Comparer le mode clair et le mode sombre",
        note: isEn ? "Real captures of the original app, with made-up cards. American Express is a trademark of its owner." : "Vraies captures de l’app d’origine, avec des cartes fictives. American Express est une marque de son propriétaire.",
        guide: isEn ? "The guide" : "Le guide", desktop: isEn ? "The French guide on a computer" : "Le guide sur ordinateur"
      }
    }
  ];
};

export const getEducation = (lang) => {
  const isEn = lang === 'en';
  return [
    { school: "INSA Rouen Normandie", degree: isEn ? "Engineering degree (master’s level), Industrial Digital Performance" : "Diplôme d’ingénieur, Performance Numérique Industrielle", period: "2023 — 2026", logo: "logos/insarouen.jpg" },
    { school: "INSA Euro-Méditerranée", degree: isEn ? "Computer science engineering studies, Fez, Morocco" : "Cycle ingénieur en informatique, Fès, Maroc", period: "2019 — 2022", logo: "logos/INSA_Euro-Mediterranee_Fes.png" },
    { school: isEn ? "Baccalauréat, Mathematical Sciences" : "Baccalauréat, Sciences Mathématiques", degree: isEn ? "Highest honors" : "Mention Très Bien", period: "2019", logo: null },
  ];
};

export const skills = {
  "Développement": [ "Rust", "TypeScript", "JavaScript", "Python", "Kotlin (Jetpack Compose)", "Swift", "React Native", "React", "Vue.js", "Node.js", "Electron", "Flutter", "PHP", "Java", "C", "REST, OpenAPI", "HTML", "CSS", "Matlab/Scilab", "UML", "LaTeX", "Git" ],
  "Encaissement & conformité fiscale": [ "NF525", "ISCA", "JET", "Factur-X", "EN 16931", "PDF/A-3", "e-reporting", "ESC/POS", "EAN/GTIN", "GS1 DataMatrix", "HACCP" ],
  "Bases de données": [ "Oracle 19c", "PL/SQL", "RMAN", "MySQL", "PostgreSQL", "MariaDB", "SQLite", "Firestore", "MongoDB", "ETL" ],
  "Cloud & DevOps": [ "Google Cloud", "Oracle Cloud (OCI)", "Firebase", "Docker", "Apple Container", "Traefik", "Oracle Linux", "ESXi", "CI/CD", "Playwright", "Postman", "PCA/PRA" ],
  "Observabilité": [ "Grafana", "Prometheus", "Loki", "Tempo", "OpenTelemetry", "Grafana Alloy", "Alertmanager", "SLI/SLO" ],
  "Moteurs de recherche & SIEM": [ "Quickwit", "Tantivy", "Elasticsearch", "SIEM", "ripgrep", "OSINT" ],
  "Cybersécurité": [ "OWASP ASVS", "ISO/IEC 27001", "EBIOS RM", "NIS2", "RGPD", "SOC 2", "OAuth 2.0", "RBAC", "SHA-256, ECDSA, Ed25519, AES-256", "EDR", "GNU/Linux Hardening", "Windows Hardening", "Kali Suite", "Wireshark", "CloudFlare Firewall", "Pentest : résilience DDoS, couches 3 à 7" ],
  "Réseaux": [ "VLAN", "802.1X", "RADIUS", "Fortinet FortiGate", "Cisco Meraki", "Wi-Fi entreprise", "Tailscale", "Câblage Cat6A", "Fluke DSX" ],
  "IA & Chatbots": [ "LLM locaux", "RAG", "LlamaIndex", "Agents conversationnels", "IA prompting", "VAPI", "Twilio", "ElevenLabs" ],
  "Data & Analytics": [ "BigQuery", "Looker", "Spotfire", "Power BI", "AppSheet", "Excel avancé", "IBM SPSS", "SAP (S/4HANA, BTP)" ],
  "IoT & Industrie 4.0": [ "Node‑RED", "OPC UA", "Arduino", "BLE", "Tuya", "Capteurs Keyence", "PLC (Siemens/Schneider)", "Step7, WinCC" ],
  "Automatisation": [ "n8n", "Zapier", "Selenium", "Workflows" ],
  "UX & Design": [ "Figma", "Adobe Illustrator", "Adobe Premiere Pro", "WordPress", "Shopify", "Blender", "MapBox GL" ],
  "Gestion de projet": [ "Agile/Scrum", "Six Sigma", "Lean", "PMP", "DMAIC", "AMDEC", "5S", "Kaizen", "ISO 9001" ],
  "Soft skills": [ "Leadership", "Communication", "Médiation", "Gestion du temps", "Adaptabilité", "Pédagogie" ]
};

// Un objet par domaine, dans le même ordre que ci-dessus
export const SKILL_OBJECTS = ['code', 'register', 'database', 'cloud', 'monitor', 'search', 'lock', 'router', 'chip', 'chart', 'robot', 'gears', 'tablet', 'board', 'bubbles'];

const SKILLS_EN = {
  "Encaissement & conformité fiscale": "Point of sale & fiscal compliance", "Bases de données": "Databases", "Observabilité": "Observability", "Réseaux": "Networks", "Wi-Fi entreprise": "Enterprise Wi-Fi", "Câblage Cat6A": "Cat6A cabling", "LLM locaux": "Local LLMs", "PCA/PRA": "Disaster recovery",
  "Moteurs de recherche & SIEM": "Search engines & SIEM", "Développement": "Development", "IoT & Industrie 4.0": "IoT & Industry 4.0", "Automatisation": "Automation", "IA & Chatbots": "AI & chatbots", "Cybersécurité": "Cybersecurity", "Gestion de projet": "Project management",
  "Excel avancé": "Advanced Excel", "Capteurs Keyence": "Keyence sensors", "IA prompting": "AI prompting", "Agents conversationnels": "Conversational agents", "RGPD": "GDPR", "Pentest : résilience DDoS, couches 3 à 7": "Pentesting: DDoS resilience, layers 3 to 7", "AMDEC": "FMEA", "Médiation": "Mediation", "Gestion du temps": "Time management", "Adaptabilité": "Adaptability", "Pédagogie": "Teaching"
};
export const translateSkills = (groups) => Object.fromEntries(Object.entries(groups).map(([g, items]) => [SKILLS_EN[g] || g, items.map((i) => SKILLS_EN[i] || i)]));
