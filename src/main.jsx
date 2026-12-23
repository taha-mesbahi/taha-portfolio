import React, { lazy, startTransition, Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App.jsx'
import { stay } from './origin'
import '@fontsource-variable/inter'
import './index.css'

// L'administration et Firebase ne sont chargés que sur cette page
const Admin = lazy(() => import('./pages/Admin.jsx'))

// En transition : React découpe ce premier rendu au lieu de bloquer la page. Le texte déjà présent reste en place jusque-là
if (stay()) startTransition(() => ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/admin" element={<Suspense fallback={null}><Admin /></Suspense>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  </React.StrictMode>,
))
