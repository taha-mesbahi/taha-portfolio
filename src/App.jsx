import { MessageCircle, Moon, Sun, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from "framer-motion";
import MusicPlayer from './MusicPlayer';
import Consent from './Consent';
import ImpactStory from './ImpactStory';
import Sites from './Sites';
import { OpenSource, Skills, Experience, Projects, Education, Certifications, Contact } from './Sections';
import { CERTIFICATIONS } from './certifications';
import { toggleTheme, useTheme } from './theme';
import { TRANSLATIONS, SKILL_OBJECTS, getEducation, getExperiences, getOpenSource, getProfile, skills, translateSkills } from './content';
import { firstLang, langOfPath, pathFor, rememberLang } from './lang';
import { applySeo } from './seo';
import { uncover } from './dots';
import { inLang, SNAPSHOT } from './projects';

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
/** Sur le serveur, la page est rendue sans écran de chargement ni lecteur : le texte complet, rien d'autre. */
const SSR = import.meta.env.SSR;

export default function App({ initialLang, initialProjects = SNAPSHOT }) {
  
  const [loading, setLoading] = useState(!SSR);
  const [lang, setLang] = useState(() => initialLang || firstLang());
  const theme = useTheme();
  const [projects, setProjects] = useState(initialProjects);
  
  // Lightbox State
  const [lightbox, setLightbox] = useState({ open: false, images: [], index: 0 });
  const [zoom, setZoom] = useState(1);
  
  const t = TRANSLATIONS[lang];
  const profileData = getProfile(lang);
  const experiencesData = getExperiences(lang);
  const openSourceData = getOpenSource(lang);

  // Initialization
  useEffect(() => {
    // Timer set to exactly 5000ms (5s)
    const timer = setTimeout(() => { uncover(); setLoading(false); }, 5000);

    // Les textes des projets sont déjà dans la page. La base ne sert qu'à les rafraîchir et à ajouter les images.
    let stop, alive = true;
    const live = setTimeout(() => import('./liveProjects').then(({ watchProjects }) => { if (alive) stop = watchProjects(setProjects); }).catch(() => {}), 1200);
    const back = () => setLang(langOfPath(window.location.pathname));
    window.addEventListener('popstate', back);

    return () => { alive = false; clearTimeout(timer); clearTimeout(live); stop?.(); window.removeEventListener('popstate', back); }
  }, []);

  // Titre, description et adresse suivent la langue
  useEffect(() => { applySeo(lang); }, [lang]);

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

  const other = lang === 'fr' ? 'en' : 'fr';
  const switchLang = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); rememberLang(other); window.history.pushState(window.history.state, '', pathFor(other)); setLang(other);
  };
  
  const scrollToId = (id) => (e) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleAdminClick = () => { window.location.hash = '#/admin'; };


  return (
    <div className="min-h-screen w-full bg-ink text-text font-sans antialiased overflow-x-clip">
      
      {!SSR && <Consent lang={lang} ready={!loading} />}
      {!SSR && <MusicPlayer />}

      <AnimatePresence>
        {loading && <LoadingScreen />}
      </AnimatePresence>

      {/* --- NAVIGATION --- */}
      <nav aria-label={lang === 'fr' ? 'Navigation principale' : 'Main navigation'} className="fixed top-4 inset-x-0 z-50 flex justify-center px-3 print:hidden">
        <div className="flex items-center max-w-full overflow-x-auto no-scrollbar rounded-full bg-card/75 shadow-float backdrop-blur-xl backdrop-saturate-150 p-1 text-sm">
          {[['about', t.nav.profile], ['open-source', t.nav.openSource], ['sites', t.nav.sites], ['skills', t.nav.stack], ['experience', t.nav.exp], ['projects', t.nav.work]].map(([id, name]) => (
            <a key={id} href={`#${id}`} onClick={scrollToId(id)} className={`${['about', 'open-source', 'skills', 'sites'].includes(id) ? 'hidden md:block ' : ''}focus-ring px-3 py-2.5 rounded-full whitespace-nowrap text-text/80 hover:text-text hover:bg-text/[0.06]`}>{name}</a>
          ))}
          <a href={pathFor(other)} hrefLang={other} lang={other} onClick={switchLang} aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'} className="focus-ring px-3 py-2.5 rounded-full whitespace-nowrap text-text/80 hover:text-text hover:bg-text/[0.06]">{lang === 'fr' ? 'EN' : 'FR'}</a>
          <button type="button" onClick={(e) => toggleTheme(e.currentTarget)} aria-label={{ fr: { dark: 'Passer en mode clair', light: 'Passer en mode sombre' }, en: { dark: 'Switch to light mode', light: 'Switch to dark mode' } }[lang][theme]} className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-full text-text/80 hover:text-text hover:bg-text/[0.06]">{theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}</button>
          <a href="#contact" onClick={scrollToId('contact')} className="focus-ring ml-1 px-4 py-2.5 rounded-full whitespace-nowrap bg-text text-ink font-medium hover:opacity-85">{t.nav.contact}</a>
        </div>
      </nav>

      {/* --- FLOATING WHATSAPP --- */}
      <a href={`https://wa.me/${profileData.whatsapp}`} target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-40 bg-[#25D366] text-white p-3 md:p-4 rounded-full shadow-float hover:brightness-110 print:hidden flex items-center justify-center" aria-label="WhatsApp">
        <MessageCircle className="w-6 h-6 md:w-7 md:h-7" fill="white" />
      </a>

      {/* --- CONTENT --- */}
      <main>
        
        {/* HERO */}
        <ImpactStory lang={lang}>
          <h1 className="text-[3.9rem] md:text-8xl xl:text-[7.25rem] font-semibold tracking-[-0.045em] text-text leading-[0.94]">{profileData.name}</h1>
          <p className="mt-4 md:mt-6 text-[1.375rem] md:text-[1.75rem] font-semibold leading-tight tracking-[-0.018em] text-text text-balance">{profileData.title}</p>
          <p className="mt-1.5 text-lg md:text-xl text-muted">{t.availability}</p>
          <p className="mt-4 md:mt-6 text-[1.0625rem] md:text-xl leading-normal md:leading-relaxed text-muted max-w-xl">{profileData.subtitle}</p>
          <div className="mt-6 md:mt-8 flex flex-wrap gap-3">
            <a href="#open-source" onClick={scrollToId('open-source')} className="focus-ring inline-flex items-center min-h-[50px] px-6 rounded-full bg-signal text-ink text-[1.0625rem] font-medium hover:opacity-90">{t.viewProjects}</a>
            <a href={profileData.cvUrl} target="_blank" rel="noopener noreferrer" className="focus-ring inline-flex items-center min-h-[50px] px-6 rounded-full bg-text/[0.07] text-text text-[1.0625rem] font-medium hover:bg-text/[0.12]">{t.downloadCV}</a>
          </div>
        </ImpactStory>

        <OpenSource title={t.openSource} t={t} lang={lang} items={openSourceData} />
        <Sites lang={lang} />
        <Skills title={t.stack} groups={lang === 'fr' ? skills : translateSkills(skills)} objects={SKILL_OBJECTS} />
        <Experience title={t.experience} more={t.more} less={t.less} items={experiencesData} />
        <Projects title={t.selectedWork} items={projects.map((p) => inLang(p, lang))} lang={lang} openLightbox={openLightbox} />
        <Education title={t.education} schools={getEducation(lang)} />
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

    </div>
  );
}
