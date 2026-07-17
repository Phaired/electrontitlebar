import { app, BrowserWindow, Menu, ipcMain, shell } from 'electron'
import { join } from 'path'
import { fileURLToPath } from 'url'
import { setupTitlebar, attachTitlebarToWindow } from 'custom-electron-titlebar/main'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

// Doit être appelé AVANT la création de la fenêtre : enregistre les handlers
// IPC utilisés par la barre de titre custom (menu, contrôles de fenêtre…).
setupTitlebar()

let mainWindow

function buildMenu() {
  // Ce menu s'affiche DANS la barre de titre custom, pas dans un menu natif.
  const template = [
    {
      label: 'Fichier',
      submenu: [
        {
          label: 'Nouveau',
          accelerator: 'CmdOrCtrl+N',
          click: () => mainWindow.webContents.send('menu-action', 'Nouveau')
        },
        {
          label: 'Ouvrir…',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow.webContents.send('menu-action', 'Ouvrir')
        },
        { type: 'separator' },
        { role: 'quit', label: 'Quitter' }
      ]
    },
    {
      label: 'Édition',
      submenu: [
        { role: 'undo', label: 'Annuler' },
        { role: 'redo', label: 'Rétablir' },
        { type: 'separator' },
        { role: 'cut', label: 'Couper' },
        { role: 'copy', label: 'Copier' },
        { role: 'paste', label: 'Coller' }
      ]
    },
    {
      label: 'Thème',
      submenu: [
        { label: 'Catppuccin Mocha', click: () => sendTheme('#1e1e2e') },
        { label: 'Nord', click: () => sendTheme('#2e3440') },
        { label: 'Dracula', click: () => sendTheme('#282a36') },
        { label: 'Solarized', click: () => sendTheme('#002b36') }
      ]
    },
    {
      label: 'Aide',
      submenu: [
        {
          label: 'Dépôt custom-electron-titlebar',
          click: () =>
            shell.openExternal('https://github.com/AlexTorresDev/custom-electron-titlebar')
        },
        { role: 'toggleDevTools', label: 'Outils de développement' }
      ]
    }
  ]

  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

function sendTheme(color) {
  mainWindow?.webContents.send('set-theme', color)
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1024,
    height: 720,
    show: false,
    backgroundColor: '#1e1e2e',
    // Masque la barre native tout en gardant les boutons système : on dessine
    // notre barre custom par-dessus.
    titleBarStyle: 'hidden',
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      // Requis : la lib require() electron/DOM depuis le preload.
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  buildMenu()

  // Relie la barre custom à cette fenêtre (minimize / maximize / close).
  attachTitlebarToWindow(mainWindow)

  mainWindow.on('ready-to-show', () => mainWindow.show())

  // electron-vite : en dev on charge le serveur Vite, sinon le HTML buildé.
  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// Exemple d'IPC renderer -> main pour la démo.
ipcMain.handle('ping', () => 'pong depuis le processus principal 👋')
