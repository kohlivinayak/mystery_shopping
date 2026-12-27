import { defineConfig } from 'vite';
export default defineConfig({ build: { rolldownOptions: { input: ['index.html', 'trips.html', 'perfume.html', 'watch.html', 'book.html', 'game.html', 'surprise.html', 'gift.html'] }, chunkSizeWarningLimit: 800 } });
