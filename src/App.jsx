import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import { auth, googleProvider } from './firebase'
import { MessageCircle, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { db } from './firebase';
import MusicPlayer from './MusicPlayer';
import Consent from './Consent';
import ImpactStory from './ImpactStory';
import Sites from './Sites';
import { OpenSource, Skills, Experience, Projects, Education, Contact } from './Sections';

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
    certifications: "Certifications",
    openSource: "Open source",
    viewCode: "Voir le code",
    more: (n) => `${n} points de plus`,
    waiting: "Chargement des projets",
    all: "Tous les domaines",
    showAll: (n) => `Afficher les ${n} certifications`,
    showLess: "Réduire la liste",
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
    certifications: "Certifications",
    openSource: "Open source",
    viewCode: "View code",
    more: (n) => `${n} more points`,
    waiting: "Loading projects",
    all: "All fields",
    showAll: (n) => `Show all ${n} certifications`,
    showLess: "Show fewer",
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
          "Led NF525 compliance, the French fiscal standard for point of sale, for a 35-year-old business application.",
          "Build Hélios Caisse, a point of sale for many registers and many stores, fully centralized.",
          "Technical product ownership: point of sale, fiscal rules and monitoring."
        ] : [
          "Conformité NF525 d’un logiciel métier vieux de 35 ans, avec toute sa complexité.",
          "Développement d’Hélios Caisse : un encaissement multi-caisses et multi-magasins, entièrement centralisé.",
          "Product ownership technique : encaissement, conformité fiscale et supervision."
        ],
        tags: ["Lead", "Product", "POS", isEn ? "Fiscal compliance" : "Conformité fiscale"]
      },
      {
        company: "MS Food", shape: "kiosk", year: 2026,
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
          "Managed requirements, architecture, development, testing, releases, deployment, technical documentation and user training across multiple restaurant brands."
        ] : [
          "Pilotage de bout en bout de la transformation numérique d’un écosystème de restauration multi-enseignes, avec plus de 40 fast-foods équipés en France.",
          "Conception et développement de l’écosystème FOODEO : POS et bornes Android, KDS Windows, commande web, backoffices, cartes digitales et tableaux de bord opérationnels.",
          "Développement de Planet Track Food pour la traçabilité HACCP : relevés de températures, checklists, historiques, rapports et fonctionnement local hors ligne.",
          "Développement de FOODEO MR Configurator sous Electron/Node.js pour standardiser menus, identité visuelle, photos produits et configurations entre POS, bornes, KDS et sites web.",
          "Développement de MyLight’s Update pour la gestion du parc Android/Windows, l’inventaire, le heartbeat et les déploiements à distance via Firebase/Firestore avec vérification SHA-256.",
          "Gestion du recueil des besoins, de l’architecture, du développement, des tests, des releases, du déploiement, de la documentation technique et de la formation des utilisateurs."
        ],
        tags: ["Digital Transformation", "Full-Stack", "Android", "Firebase", "HACCP", "Product"]
      },{
  company: "Jdepann&Go", shape: "truck", year: 2026,
  logo: "logos/jdepann-go.jpg",
  link: "https://www.jdepannandgo.fr/", // Update if different
  role: isEn ? "Director of IT Operations & Lead Developer" : "Directeur des Opérations IT & Développeur Lead",
  period: isEn ? "Jan. 2026 — Apr. 2026" : "Janv. 2026 — Avr. 2026",
  location: "Paris / Remote",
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
        role: isEn ? "Network Deployment Engineer" : "Ingénieur Déploiement Réseau",
        period: isEn ? "Aug. 2025 — Sept. 2025" : "Août 2025 — Sept. 2025",
        location: "Rouen (On-site)",
        bullets: isEn ? [
            "Opening DARTY Rouen Docks 76: Cat6A cabling, Fluke cert.",
            "Network Security: Minimal ACLs, VLAN segmentation, 802.1X."
        ] : [
            "Ouverture DARTY Rouen Docks 76 : câblage Cat6A, certif Fluke.",
            "Sécurité réseau : ACL minimales, segmentation VLAN, 802.1X."
        ],
        tags: ["Network", "SysAdmin", "Security"]
      },
      {
        company: "Ampère (Renault Group)", shape: "motor", year: 2025,
        logo: "logos/ampere-renault.png",
        link: "https://www.ampere.cars/",
        role: isEn ? "Apprentice Data Engineer & Full-Stack" : "Apprenti ingénieur Data & Full-Stack",
        period: "Sept. 2023 — 2025",
        location: "Cléon (Hybrid)",
        bullets: isEn ? [
            "Data analysis & process optimization on EV motor lines.",
            "Real-time KPI Dashboards: +37% speed, -80% errors.",
            "Excel to Web App migration (Node.js, PHP, MySQL).",
            "Industrial Cybersec: CVE remediation, ESD alerts (Python)."
        ] : [
            "Pilotage de l’analyse de données et optimisation des processus.",
            "Dashboards KPI temps réel : +37% de rapidité, -80% d’erreurs.",
            "Refonte Excel → plateforme web WMS sécurisée.",
            "Cybersécurité industrielle : remédiation CVEs, alertes ESD."
        ],
        tags: ["Data", "Industrie 4.0", "Full-Stack", "Cyber"]
      },
      {
        company: "8th Sense Group", shape: "container", year: 2024,
        logo: "logos/8thsensegrp.png",
        link: "https://8thsensegroup.ca/",
        role: isEn ? "Sales Representative (Commodities)" : "Sales Representative — Commerce",
        period: "Nov. 2022 — Fév. 2024",
        location: "Toronto (Remote)",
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
        period: "Juil. 2023 — Nov. 2023",
        location: "Canteleu",
        bullets: isEn ? [
            "Developed 'Stock Pro' (SaaS CRM/WMS/ERP) for agri-food.",
            "+32% operational efficiency via automation."
        ] : [
            "Développement de ‘Stock Pro’ (SaaS CRM/WMS/ERP).",
            "+32% d’efficacité opérationnelle."
        ],
        tags: ["SaaS", "WMS", "ERP"]
      },
      {
        company: "Planet Of Morocco", shape: "laptop", year: 2022,
        logo: "logos/planetofmorocco.png",
        link: "https://planetofmorocco.com",
        role: isEn ? "Web Marketing Manager / Dev" : "Web Marketing Manager / Dev Web",
        period: "2021 — 2022",
        location: "Fès, Maroc",
        bullets: isEn ? ["WordPress showcase site, Instagram funnel automation."] : ["Site vitrine WordPress, automatisation funnel Instagram."],
        tags: ["Web", "Marketing"]
      },
      {
        company: "AMA Détergents", shape: "bottles", year: 2021,
        logo: "logos/amadetergent.jpg",
        link: "https://enosis.ma/histoire/",
        role: isEn ? "Junior Quality Engineer" : "Ingénieur Qualité Junior",
        period: "2021",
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

// FULL CERTIFICATIONS LIST PRESERVED
const certifications = [
  { title: "ISO/IEC 27001 Information Security Associate™", org: "SkillFront", date: "2025", domain: "Sécurité" },
  { title: "ISO 9001:2015 — Quality Management System (QMS)", org: "Alison", date: "2024", domain: "Qualité" },
  { title: "ISO 31000:2018 — Enterprise Risk Management", org: "Alison", date: "2024", domain: "Gestion des risques" },
  { title: "Les principes RGPD de la protection des données", org: "CNIL", date: "2023", domain: "Conformité" },
  { title: "Privacy Impact Assessment (PIA — dev‑oriented)", org: "OAIC (Australie)", date: "2023", domain: "Conformité" },
  { title: "Défense : La protection du secret", org: "DRSD", date: "2023", domain: "Sécurité" },
  { title: "ANSSI SecNum (Sécurité Numérique)", org: "ANSSI", date: "2023", domain: "Sécurité" },
  { title: "Cybercrime and Electronic Evidence", org: "Conseil de l’Europe", date: "2024", domain: "Droit & Cyber" },
  { title: "AI Masterclass", org: "Renault Group", date: "2024", domain: "Data & AI" },
  { title: "Introduction to Large Language Models", org: "Google Cloud Skills Boost", date: "2024", domain: "Data & AI" },
  { title: "ChatGPT for Data Analytics", org: "Luke Barousse", date: "2023", domain: "Data & AI" },
  { title: "Introduction to SQL", org: "DataCamp", date: "—", domain: "Data & AI" },
  { title: "Data Literacy", org: "DataCamp", date: "2024", domain: "Data & AI" },
  { title: "Building No‑Code Apps with AppSheet: Foundations", org: "Google Cloud Skills Boost", date: "2024", domain: "No‑Code" },
  { title: "Introduction to ISO/SAE 21434 — Road Vehicles Cybersecurity", org: "Ampère", date: "2024", domain: "Automobile" },
  { title: "Protégez vos systèmes numériques connectés", org: "Groupe INSA", date: "2024", domain: "Sécurité" },
  { title: "Smart Cities — Solving Urban Problems Using Technology", org: "LinkedIn", date: "2024", domain: "Ville & Systèmes" },
  { title: "Project Management Foundations", org: "PMI", date: "2023", domain: "Management" },
  { title: "Guide to Advanced Lean Manufacturing Using Innovation and AI", org: "Alison", date: "2024", domain: "Lean" },
  { title: "Mediation and Conflict Resolution", org: "ESSEC", date: "2023", domain: "Management" },
  { title: "Anti‑Trust Laws", org: "Renault Group", date: "2023", domain: "Droit" },
  { title: "Données et Gouvernance Urbaine", org: "Sciences Po", date: "2024", domain: "Gouvernance" },
  { title: "Human Rights in the Armed Forces", org: "Conseil de l’Europe", date: "2023", domain: "Droit" },
  { title: "Open‑Source Intelligence (OSINT)", org: "Basel Institute on Governance", date: "2022", domain: "OSINT" },
  { title: "Visualizing Cases and Flows of Money", org: "Basel Institute on Governance", date: "2022", domain: "OSINT" },
  { title: "Source and Application of Funds Analysis", org: "Basel Institute on Governance", date: "2022", domain: "OSINT" },
  { title: "Operational Analysis of Suspicious Transaction Reports", org: "Basel Institute on Governance", date: "2022", domain: "AML/CFT" },
  { title: "Anti‑Money Laundering & Counter Financing of Terrorism (AML/CFT)", org: "Egmont Group", date: "2023", domain: "AML/CFT" },
  { title: "International Cooperation and Mutual Legal Assistance", org: "Basel Institute on Governance", date: "2022", domain: "Droit" },
  { title: "Introduction to Networking", org: "Hack The Box", date: "2023", domain: "Réseau" },
  { title: "Introduction to International Trade & eBusiness", org: "eBSI Export Academy", date: "2023", domain: "Commerce" },
  { title: "Introduction to International Trade", org: "eBSI Export Academy", date: "2023", domain: "Commerce" },
  { title: "International Model United Nations", org: "United Nations", date: "2024", domain: "Diplomatie" },
  { title: "Agir pour contribuer à la sécurité numérique", org: "Cybermalveillance.gouv.fr", date: "2024", domain: "Sécurité" },
  { title: "Vigipirate : Faire face ensemble à la menace terroriste", org: "SGDSN", date: "2024", domain: "Sécurité" },
  { title: "Comprendre la Propriété Intellectuelle (PI)", org: "INPI France", date: "2023", domain: "Droit" },
  { title: "TOEFL (score certifiant)", org: "ETS", date: "2019", domain: "Langues" },
  { title: "DALF C1 (Diplôme de français avancé)", org: "France Éducation international", date: "2018", domain: "Langues" },
  { title: "Certificat de dactylographie", org: "Ratatype", date: "—", domain: "Divers" },
  { title: "Honor award in Music Theory", org: "MJCC Maroc", date: "2016", domain: "Divers" },
];

const education = [
  { school: "INSA Rouen Normandie", degree: "Ingénieur — Performance Numérique Industrielle", period: "2023 — 2026", logo: "logos/insarouen.jpg" },
  { school: "INSA Euro-Méditerranée", degree: "Diplôme d’Ingénieur — Informatique", period: "2019 — 2022", logo: "logos/INSA_Euro-Mediterranee_Fes.png" },
  { school: "Baccalauréat — Sciences Mathématiques", degree: "Mention Très Bien", period: "2019", logo: null },
];

const skills = {
  "Data & Analytics": [ "Excel avancé", "SQL (MySQL/PSQL)", "BigQuery", "GCP", "Looker", "Spotfire", "Power BI", "AppSheet", "IBM SPSS", "SAP (S/4HANA, BTP)" ],
  "Moteurs de recherche & SIEM": [ "Quickwit", "Tantivy", "Elasticsearch", "SIEM", "ripgrep", "OSINT" ],
  "Développement": [ "Rust", "Kotlin", "Swift", "Python", "Node.js", "PHP", "Vue.js", "JavaScript", "TypeScript", "HTML", "CSS", "C", "Java", "Matlab/Scilab", "UML", "Git", "Firebase", "LaTeX" ],
  "IoT & Industrie 4.0": [ "Node‑RED", "OPC UA", "Arduino", "Capteurs Keyence", "Automatisation", "PLC (Siemens/Schneider)", "Step7, WinCC", "Grafana" ],
  "Automatisation": [ "n8n", "Zapier", "Workflows", "AppSheet" ],
  "IA & Chatbots": [ "LlamaIndex", "IA prompting", "VAPI", "Twilio", "ElevenLabs", "Agents conversationnels" ],
  "UX & Design": [ "Figma", "Adobe Illustrator", "Adobe Premiere Pro", "WordPress", "Shopify", "Blender", "MapBox GL" ],
  "Cybersécurité": [ "ISO/IEC 27001", "RGPD", "SOC 2", "Wireshark", "GNU/Linux Hardening", "Windows Hardening", "Kali Suite", "CloudFlare Firewall", "Pentest : résilience DDoS, couches 3 à 7" ],
  "Gestion de projet": [ "Six Sigma", "Lean", "Agile/Scrum", "PMP", "DMAIC", "AMDEC", "5S", "Kaizen", "ISO 9001" ],
  "Soft skills": [ "Leadership", "Communication", "Médiation", "Gestion du temps", "Adaptabilité", "Pédagogie" ]
};

const SKILLS_EN = {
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
  const [domain, setDomain] = useState("Tous");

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

  const filteredCerts = useMemo(() => {
    return certifications.filter((c) => (domain === "Tous" ? true : c.domain === domain))
      .filter((c) => searchTerm.trim() ? (c.title + c.org).toLowerCase().includes(searchTerm.toLowerCase()) : true);
  }, [searchTerm, domain]);
  const domains = ["Tous", ...Array.from(new Set(certifications.map((c) => c.domain)))];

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
        <Education title={t.education} certTitle={t.certifications} all={t.all} showAll={t.showAll} showLess={t.showLess} schools={education} certs={filteredCerts} domains={domains} domain={domain} setDomain={setDomain} />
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
