const log = document.getElementById('log')
const body = document.body

function setLog(msg) {
  log.textContent = msg
}

// Bouton de démo : appelle le main via l'API exposée par le preload.
document.getElementById('ping').addEventListener('click', async () => {
  const reply = await window.api.ping()
  setLog(`IPC → ${reply}`)
})

// Réagit aux actions du menu (Fichier ▸ Nouveau / Ouvrir).
window.api.onMenuAction((action) => {
  setLog(`Menu déclenché : « ${action} »`)
})

// Synchronise le fond de la page avec le thème choisi dans la barre.
const THEME_TEXT = {
  '#1e1e2e': 'Catppuccin Mocha',
  '#2e3440': 'Nord',
  '#282a36': 'Dracula',
  '#002b36': 'Solarized'
}
window.api.onSetTheme((hex) => {
  body.style.setProperty('--bg', hex)
  setLog(`Thème appliqué : ${THEME_TEXT[hex] ?? hex}`)
})
