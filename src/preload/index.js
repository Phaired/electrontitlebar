import { contextBridge, ipcRenderer } from 'electron'
import { Titlebar, TitlebarColor } from 'custom-electron-titlebar'

// La barre de titre custom s'instancie dans le preload : il a accès au DOM
// ET au module electron (sandbox: false). C'est le pattern officiel de la lib.
let titlebar

window.addEventListener('DOMContentLoaded', () => {
  titlebar = new Titlebar({
    backgroundColor: TitlebarColor.fromHex('#1e1e2e'),
    // Un peu de style pour montrer les options dispo.
    menuPosition: 'left',
    titleHorizontalAlignment: 'center'
  })

  titlebar.updateTitle('POC · custom-electron-titlebar')
})

// Le main peut demander de changer la couleur de fond de la barre.
ipcRenderer.on('set-theme', (_e, hex) => {
  titlebar?.updateBackground(TitlebarColor.fromHex(hex))
})

// API minimale exposée au renderer (contextIsolation: true).
contextBridge.exposeInMainWorld('api', {
  ping: () => ipcRenderer.invoke('ping'),
  onMenuAction: (cb) => ipcRenderer.on('menu-action', (_e, action) => cb(action)),
  onSetTheme: (cb) => ipcRenderer.on('set-theme', (_e, hex) => cb(hex))
})
