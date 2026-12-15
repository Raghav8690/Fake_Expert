import { defineConfig } from 'vite'
import { games } from './src/hub/catalogue'

export default defineConfig(({mode}) => mode === 'standalone' ? {
  root: 'games/fake-expert',
  publicDir: '../../public',
  build: {outDir: '../../dist-legacy', emptyOutDir: true},
} : {
  build: {
    rollupOptions: {
      input: ['index.html', ...games.map(game => game.href.slice(1)+'index.html')],
    },
  },
})
