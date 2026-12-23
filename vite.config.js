import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  base: '/taha-portfolio/',
  build: {
    outDir: isSsrBuild ? '.ssr' : 'dist',
    assetsDir: 'assets_debug',
    emptyOutDir: true,
    copyPublicDir: !isSsrBuild,
    // Deux pages : le portfolio et la 404, que GitHub Pages sert pour toute adresse inconnue
    ...(isSsrBuild ? {} : { rollupOptions: { input: ['index.html', '404.html'] } }),
sourcemap: false, // Le code d'origine n'est pas publié avec le site
  },
}))
