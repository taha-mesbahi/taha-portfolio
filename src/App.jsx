import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from './firebase'
import { MessageCircle, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from './firebase';
import MusicPlayer from './MusicPlayer';
import Consent from './Consent';
import ImpactStory from './ImpactStory';
import Sites from './Sites';
import { OpenSource, Skills, Experience, Projects, Education, Certifications, Contact } from './Sections';
import { CERTIFICATIONS } from './certifications';

// ==========================================
// 1. TRANSLATIONS & DATA
// ==========================================

const TRANSLATIONS = {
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
    more: (n) => (n > 1 ? `${n} points de plus` : 'Un point de plus'),
    less: 'Réduire',
    waiting: "Chargement des projets",
    contactTitle: "Contact",
    contactDesc: "Une question technique, un retour sur un projet open source ou l’envie d’échanger ? Écrivez-moi.",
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
    more: (n) => (n > 1 ? `${n} more points` : 'One more point'),
    less: 'Show less',
    waiting: "Loading projects",
    contactTitle: "Contact",
    contactDesc: "A technical question, feedback on an open source project, or just want to talk? Get in touch.",
    nav: { profile: "Profile", openSource: "Open source", sites: "Websites", work: "Projects", exp: "Experience", stack: "Skills", contact: "Contact" }
  }
};

const getProfile = (lang) => ({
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

const getExperiences = (lang) => {
    const isEn = lang === 'en';
    return [
      {
        company: "IDEA Informatique", shape: "register", year: 2026,
        logo: null,
        link: null,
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

const getOpenSource = (lang) => {
  const isEn = lang === 'en';
  return [
    {
      name: "Silex",
      url: "https://github.com/taha-mesbahi/silex",
      image: "open-source/silex-dark.svg",
      description: isEn
        ? "A local AI engine for Apple Silicon Macs, written from scratch in Rust and Metal. It can run a 30B model in 6.2 GiB of memory instead of 16.3, at the cost of speed. The measurements are public."
        : "Un moteur d’IA locale pour Mac Apple Silicon, écrit de zéro en Rust et Metal. Il peut faire tourner un modèle 30B dans 6,2 Gio de mémoire au lieu de 16,3, au prix de la vitesse. Les mesures sont publiques.",
      stack: ["Rust", "Metal", "LLM"]
    },
    {
      name: "Before You Ship",
      url: "https://github.com/taha-mesbahi/before-you-ship",
      image: "open-source/before-you-ship-dark.svg",
      description: isEn
        ? "A strict release gate for developers and their coding agents. It turns 20 public failures into checks. What could not be checked is not a pass."
        : "Un contrôle strict avant mise en production, pour les développeurs et leurs agents IA. Il transforme 20 pannes publiques en vérifications. Ce qui n’a pas pu être vérifié n’est pas validé.",
      stack: ["Node.js", "OWASP ASVS", "OSV", "CISA KEV"]
    },
    {
      name: "BitBridge",
      url: "https://github.com/taha-mesbahi/bitbridge",
      image: "open-source/bitbridge-dark.svg",
      description: isEn
        ? "A Mac installer that opens BitLocker drives in Finder, read-only. Built on anylinuxfs. The recovery key stays in the macOS Keychain."
        : "Un installeur Mac qui ouvre les disques BitLocker dans le Finder, en lecture seule. Il s’appuie sur anylinuxfs. La clé de récupération reste dans le trousseau macOS.",
      stack: ["macOS", "Shell", "AppleScript"]
    }
  ];
};

const education = [
  { school: "INSA Rouen Normandie", degree: "Ingénieur — Performance Numérique Industrielle", period: "2023 — 2026", logo: "logos/insarouen.jpg" },
  { school: "INSA Euro-Méditerranée", degree: "Diplôme d’Ingénieur — Informatique", period: "2019 — 2022", logo: "logos/INSA_Euro-Mediterranee_Fes.png" },
  { school: "Baccalauréat — Sciences Mathématiques", degree: "Mention Très Bien", period: "2019", logo: null },
];

const skills = {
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

const SKILLS_EN = {
  "Encaissement & conformité fiscale": "Point of sale & fiscal compliance", "Bases de données": "Databases", "Observabilité": "Observability", "Réseaux": "Networks", "Wi-Fi entreprise": "Enterprise Wi-Fi", "Câblage Cat6A": "Cat6A cabling", "LLM locaux": "Local LLMs", "PCA/PRA": "Disaster recovery",
  "Moteurs de recherche & SIEM": "Search engines & SIEM", "Développement": "Development", "IoT & Industrie 4.0": "IoT & Industry 4.0", "Automatisation": "Automation", "IA & Chatbots": "AI & chatbots", "Cybersécurité": "Cybersecurity", "Gestion de projet": "Project management",
  "Excel avancé": "Advanced Excel", "Capteurs Keyence": "Keyence sensors", "IA prompting": "AI prompting", "Agents conversationnels": "Conversational agents", "RGPD": "GDPR", "Pentest : résilience DDoS, couches 3 à 7": "Pentesting: DDoS resilience, layers 3 to 7", "AMDEC": "FMEA", "Médiation": "Mediation", "Gestion du temps": "Time management", "Adaptabilité": "Adaptability", "Pédagogie": "Teaching"
};
const translateSkills = (groups) => Object.fromEntries(Object.entries(groups).map(([g, items]) => [SKILLS_EN[g] || g, items.map((i) => SKILLS_EN[i] || i)]));

// ==========================================
// 2. SEO & UTILS
// ==========================================

const SchemaMarkup = ({ profile }) => {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Person",
        "name": profile.name,
        "jobTitle": profile.title,
        "url": "https://tahamesbahi.com",
        "sameAs": [ profile.linkedin, profile.github ],
        "email": profile.email,
        "address": { "@type": "PostalAddress", "addressLocality": "Montpellier", "addressCountry": "France" }
    };
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />;
};

const SEOHead = ({ lang, profile }) => {
    useEffect(() => {
        document.title = `${profile.name} | ${profile.title}`;
        document.documentElement.lang = lang;
        const metaDesc = document.querySelector('meta[name="description"]');
        if (metaDesc) {
            metaDesc.content = lang === 'fr' 
                ? `Portfolio de ${profile.name}, ingénieur logiciel à Montpellier : logiciels d’encaissement, projets open source, data et cybersécurité.`
                : `Portfolio of ${profile.name}, software engineer in Montpellier: point-of-sale software, open source projects, data and cybersecurity.`;
        }
    }, [lang, profile]);
    return null;
};

// ==========================================
// 3. UI COMPONENTS
// ==========================================

// 5 Seconds Loading Screen

// Replace your existing LoadingScreen component with this one:

// 5 Seconds Loading Screen (Fixed for iPhone/iOS)
const LoadingScreen = () => {
    return (
        <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="fixed inset-0 z-[9999] bg-black flex items-center justify-center overflow-hidden" 
        >
            <div className="absolute inset-0 w-full h-full">
                <iframe 
                    src="https://my.spline.design/nexbotrobotcharacterconcept-FDt7cww2KDcL0RxmRfz1cZG7/" 
                    frameBorder="0" 
                    width="100%" 
                    height="100%" 
                    title="Loading Robot"
                    // vvv IMPORTANT: This allows WebGL/Sensors on mobile vvv
                    allow="fullscreen; accelerometer; gyroscope; magnetometer; execution-while-out-of-viewport; execution-while-not-rendered"
                    style={{ 
                        pointerEvents: 'auto', 
                        width: '100%', 
                        height: '100%', 
                        border: 'none',
                        position: 'absolute',
                        top: 0,
                        left: 0
                    }} 
                />
            </div>
            
            <div className="absolute bottom-16 left-0 right-0 text-center pointer-events-none px-4 z-10">
                <div className="inline-flex flex-col items-center gap-3">
                    <div className="text-[#81D8D0] font-mono text-xs md:text-sm tracking-[0.2em] animate-pulse">
                        SYSTEM INITIALIZATION...
                    </div>
                    {/* Progress Bar: 5 Seconds Duration */}
                    <div className="w-48 md:w-64 h-1 bg-white/10 rounded-full overflow-hidden">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 5, ease: "linear" }}
                            className="h-full bg-[#81D8D0]"
                        />
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
// ==========================================
// 4. MAIN APP
// ==========================================
export default function App() {
  
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('en');
  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [user, setUser] = useState(null);
  
  // Lightbox State
  const [lightbox, setLightbox] = useState({ open: false, images: [], index: 0 });
  const [zoom, setZoom] = useState(1);
  
  const [searchTerm, setSearchTerm] = useState("");

  const t = TRANSLATIONS[lang];
  const profileData = getProfile(lang);
  const experiencesData = getExperiences(lang);
  const openSourceData = getOpenSource(lang);

  // Initialization
  useEffect(() => {
    const browserLang = navigator.language || navigator.userLanguage;
    if (browserLang.startsWith('fr')) setLang('fr');

    // Timer set to exactly 5000ms (5s)
    const timer = setTimeout(() => setLoading(false), 5000);

    const q = query(collection(db,'projects'), orderBy('featured','desc'), orderBy('createdAt','desc'));
    const unsub = onSnapshot(q, (snap)=>{
      setProjects(snap.docs.map(d=>({ id:d.id, ...d.data() })));
      setLoadingProjects(false);
    });
    const authUnsub = onAuthStateChanged(auth, (u) => setUser(u || null));
    
    return () => { clearTimeout(timer); unsub(); authUnsub(); }
  }, []);

  // Lightbox Logic
  useEffect(() => {
    if(lightbox.open) setZoom(1);
    const onKey = (e) => { 
        if(e.key === 'Escape') closeLightbox();
        if(e.key === 'ArrowRight') nextImage();
        if(e.key === 'ArrowLeft') prevImage();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox]);

  const openLightbox = (images, index=0) => setLightbox({ open:true, images: Array.isArray(images) ? images : [images], index });
  const closeLightbox = () => { setLightbox(prev => ({...prev, open:false})); setZoom(1); };
  const nextImage = (e) => { if(e) e.stopPropagation(); setLightbox(l => ({...l, index:(l.index + 1) % l.images.length})); setZoom(1); };
  const prevImage = (e) => { if(e) e.stopPropagation(); setLightbox(l => ({...l, index:(l.index - 1 + l.images.length) % l.images.length})); setZoom(1); };
  const toggleZoom = (e) => { if(e) e.stopPropagation(); setZoom(z => z === 1 ? 2.5 : 1); };

  const toggleLang = () => setLang(prev => prev === 'fr' ? 'en' : 'fr');
  
  const scrollToId = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAdminClick = async () => {
    try {
      if (!user) await signInWithPopup(auth, googleProvider)
      window.location.hash = '#/admin'
    } catch (e) { alert("Connexion annulée.") }
  };


  return (
    <div className="min-h-screen w-full bg-ink text-text font-sans antialiased selection:bg-[#81D8D0] selection:text-black overflow-x-clip">
      
      <SEOHead lang={lang} profile={profileData} />
      <Consent lang={lang} ready={!loading} />
      <MusicPlayer />
      <SchemaMarkup profile={profileData} />

      <AnimatePresence>
        {loading && <LoadingScreen />}
      </AnimatePresence>

      {/* --- NAVIGATION --- */}
      <nav aria-label={lang === 'fr' ? 'Navigation principale' : 'Main navigation'} className="fixed top-4 inset-x-0 z-50 flex justify-center px-3 print:hidden">
        <div className="flex items-center gap-0.5 max-w-full overflow-x-auto no-scrollbar rounded-full border border-line bg-panel/95 p-1 text-[13px] sm:text-sm">
          {[['about', t.nav.profile], ['open-source', t.nav.openSource], ['sites', t.nav.sites], ['skills', t.nav.stack], ['experience', t.nav.exp], ['projects', t.nav.work]].map(([id, name]) => (
            <a key={id} href={`#${id}`} onClick={scrollToId(id)} className={`${['about', 'skills', 'sites'].includes(id) ? 'hidden sm:block ' : ''}px-2 sm:px-3 py-2 rounded-full whitespace-nowrap text-text/80 hover:text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal`}>{name}</a>
          ))}
          <button type="button" onClick={toggleLang} aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'} className="px-2 sm:px-3 py-2 rounded-full whitespace-nowrap text-text/80 hover:text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{lang === 'fr' ? 'EN' : 'FR'}</button>
          <a href="#contact" onClick={scrollToId('contact')} className="px-3 sm:px-4 py-2 rounded-full whitespace-nowrap bg-signal text-ink font-medium hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{t.nav.contact}</a>
        </div>
      </nav>

      {/* --- FLOATING WHATSAPP --- */}
      <a href={`https://wa.me/${profileData.whatsapp}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-40 bg-[#25D366] text-white p-3 md:p-4 rounded-full hover:brightness-110 print:hidden flex items-center justify-center" aria-label="WhatsApp">
        <MessageCircle className="w-6 h-6 md:w-7 md:h-7" fill="white" />
      </a>

      {/* --- CONTENT --- */}
      <main className="mx-auto max-w-7xl px-4 md:px-8 print:bg-white print:text-black print:pt-0">
        
        {/* HERO */}
        <ImpactStory lang={lang}>
          <h1 className="text-6xl md:text-7xl xl:text-8xl font-semibold tracking-tight text-text leading-[0.95]">{profileData.name}</h1>
          <p className="mt-5 text-xl md:text-2xl text-signal">{profileData.title}</p>
          <p className="text-base md:text-lg text-muted">{t.availability}</p>
          <p className="mt-6 text-base md:text-lg leading-relaxed text-text/85 max-w-xl">{profileData.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#open-source" onClick={scrollToId('open-source')} className="inline-flex items-center min-h-[48px] px-6 rounded-full bg-text text-ink font-medium hover:bg-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal">{t.viewProjects}</a>
            <a href={profileData.cvUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[48px] px-6 rounded-full border border-line text-text hover:border-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-signal">{t.downloadCV}</a>
          </div>
        </ImpactStory>

        <OpenSource title={t.openSource} cta={t.viewCode} items={openSourceData} />
        <Sites lang={lang} />
        <Skills title={t.stack} groups={lang === 'fr' ? skills : translateSkills(skills)} />
        <Experience title={t.experience} more={t.more} items={experiencesData} />
        <Projects title={t.selectedWork} loading={loadingProjects} waiting={t.waiting} items={projects} openLightbox={openLightbox} />
        <Education title={t.education} schools={education} />
        <Certifications title={t.certifications} more={t.moreCerts} less={t.less} valid={t.validUntil} lang={lang} groups={CERTIFICATIONS} />
        <Contact title={t.contactTitle} text={t.contactDesc} profile={profileData} lang={lang} onAdmin={handleAdminClick} />
      </main>

      {/* --- LIGHTBOX --- */}
      <AnimatePresence>
        {lightbox.open && (
            <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center"
                onClick={closeLightbox}
            >
                {/* Controls */}
                <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 pointer-events-none">
                    <div className="pointer-events-auto bg-white/10 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-full text-xs font-mono text-zinc-300">
                        {lightbox.index + 1} / {lightbox.images.length}
                    </div>
                    <div className="pointer-events-auto flex items-center gap-2">
                        <button onClick={toggleZoom} className="p-2.5 rounded-full bg-white/10 border border-white/10 text-white hover:bg-white/20 transition-colors" title="Zoom">
                            {zoom > 1 ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); closeLightbox(); }} className="p-2.5 rounded-full bg-white/10 border border-white/10 text-white hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 transition-colors" title="Close">
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Arrows */}
                {lightbox.images.length > 1 && (
                    <>
                        <button onClick={prevImage} className="absolute left-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/20 hover:scale-110 transition-all hidden md:flex items-center justify-center group" title="Prev">
                            <ChevronLeft size={24} className="group-hover:-translate-x-0.5 transition-transform" />
                        </button>
                        <button onClick={nextImage} className="absolute right-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/20 hover:scale-110 transition-all hidden md:flex items-center justify-center group" title="Next">
                            <ChevronRight size={24} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </>
                )}

                {/* Image */}
                <div className="relative w-full h-full flex items-center justify-center overflow-hidden p-4 md:p-10" onClick={(e) => e.stopPropagation()}>
                    <motion.img
                        key={lightbox.index}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: zoom }}
                        transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 30 }}
                        src={lightbox.images[lightbox.index]}
                        alt="Preview"
                        className={`max-w-full max-h-full object-contain shadow-2xl rounded-sm ${zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
                        onClick={toggleZoom}
                        draggable={zoom > 1}
                        onDragStart={(e) => { if(zoom === 1) e.preventDefault() }}
                    />
                </div>
            </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #050505; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #81D8D0; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        
        @keyframes fadeUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        @media print {
            .print\\:hidden { display: none !important; }
            .print\\:bg-white { background-color: white !important; color: black !important; }
            body { background-color: white !important; }
            .fixed { position: static !important; }
        }
      `}</style>
    </div>
  );
}
