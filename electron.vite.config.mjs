import { resolve } from 'path'
import { defineConfig } from 'electron-vite'

export default defineConfig({
  main: {
    // Remplace l'ancien externalizeDepsPlugin() (déprécié en electron-vite 5).
    // Les deps (dont custom-electron-titlebar/main) restent externes : require()'d
    // depuis node_modules au runtime, pas bundlées. `true` est déjà le défaut.
    build: { externalizeDeps: true }
  },
  preload: {
    // Idem côté preload : la lib charge son propre CSS au runtime.
    build: { externalizeDeps: true }
  },
  renderer: {
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src')
      }
    }
  }
})
