const { app, BrowserWindow, screen, ipcMain, Tray, Menu, nativeImage, desktopCapturer, globalShortcut } = require('electron')
const path = require('path')
const fs = require('fs')

const CONFIG_PATH = path.join(app.getPath('userData'), 'config.json')
const isDev = process.argv.includes('--dev')

let snailWindow = null
let chatWindow = null
let captureWindow = null
let tray = null

// --- Config ---
function loadConfig() {
  const defaults = {
    llmProvider: 'ollama',       // 'ollama' | 'anthropic'
    ollamaModel: 'llama3.2',
    ollamaUrl: 'http://localhost:11434',
    anthropicApiKey: '',
    anthropicModel: 'claude-haiku-4-5-20251001',
    snailSpeed: 1,
    snailSize: 64,
    language: 'tr',
    autoStart: false,
  }
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      return { ...defaults, ...JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8')) }
    }
  } catch {}
  return defaults
}

function saveConfig(config) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(config, null, 2))
}

// --- Snail Window ---
function createSnailWindow() {
  const primaryDisplay = screen.getPrimaryDisplay()
  const { width, height } = primaryDisplay.bounds  // use full bounds, not workArea

  snailWindow = new BrowserWindow({
    width,
    height,
    x: primaryDisplay.bounds.x,
    y: primaryDisplay.bounds.y,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    focusable: false,
    hasShadow: false,
    show: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  // screen-saver level puts it above taskbar & other windows on Windows
  snailWindow.setAlwaysOnTop(true, 'screen-saver')
  snailWindow.setIgnoreMouseEvents(true, { forward: true })
  snailWindow.loadFile(path.join(__dirname, 'snail.html'))

  if (isDev) snailWindow.webContents.openDevTools({ mode: 'detach' })

  snailWindow.webContents.on('did-finish-load', () => {
    snailWindow.webContents.send('init', loadConfig())
  })
}

// Called from renderer when mouse enters/leaves snail hitbox
ipcMain.on('set-ignore-mouse', (_, ignore) => {
  if (snailWindow) snailWindow.setIgnoreMouseEvents(ignore, { forward: true })
})

// --- Chat Window ---
function createChatWindow() {
  if (chatWindow) {
    chatWindow.focus()
    return
  }

  const display = screen.getPrimaryDisplay()
  chatWindow = new BrowserWindow({
    width: 420,
    height: 620,
    x: display.workAreaSize.width - 440,
    y: display.workAreaSize.height - 660,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  chatWindow.loadFile(path.join(__dirname, 'chat.html'))
  chatWindow.on('closed', () => { chatWindow = null })
  chatWindow.webContents.on('did-finish-load', () => {
    chatWindow.webContents.send('init', loadConfig())
  })
}

// --- Capture Overlay ---
function createCaptureWindow(callback) {
  const { x, y, width, height } = screen.getPrimaryDisplay().bounds

  captureWindow = new BrowserWindow({
    width,
    height,
    x,
    y,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  })

  captureWindow.setIgnoreMouseEvents(false)
  captureWindow.loadFile(path.join(__dirname, 'capture.html'))
  captureWindow.on('closed', () => { captureWindow = null })

  const cleanup = () => {
    ipcMain.removeListener('capture-region', onRegion)
    ipcMain.removeListener('capture-cancel', onCancel)
  }

  const onRegion = async (event, region) => {
    cleanup()
    captureWindow.close()
    const imageData = await captureScreenRegion(region)
    callback(imageData)
  }

  const onCancel = () => {
    cleanup()
    captureWindow.close()
  }

  ipcMain.once('capture-region', onRegion)
  ipcMain.once('capture-cancel', onCancel)
}

async function captureScreenRegion(region) {
  const sources = await desktopCapturer.getSources({
    types: ['screen'],
    thumbnailSize: {
      width: screen.getPrimaryDisplay().bounds.width,
      height: screen.getPrimaryDisplay().bounds.height,
    },
  })

  if (!sources.length) return null

  const fullImage = sources[0].thumbnail
  const sf = screen.getPrimaryDisplay().scaleFactor
  const scaledRegion = {
    x: Math.round(region.x * sf),
    y: Math.round(region.y * sf),
    width: Math.round(region.width * sf),
    height: Math.round(region.height * sf),
  }
  const cropped = fullImage.crop(scaledRegion)
  return cropped.toDataURL()
}

// --- Tray ---
function createTray() {
  const iconPath = path.join(__dirname, '..', 'assets', 'tray-icon.png')
  const icon = fs.existsSync(iconPath)
    ? nativeImage.createFromPath(iconPath)
    : nativeImage.createEmpty()

  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon)
  tray.setToolTip('SnailBuddy')

  const menu = Menu.buildFromTemplate([
    { label: 'Open Chat', click: createChatWindow },
    { label: 'Settings', click: openSettings },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ])

  tray.setContextMenu(menu)
  tray.on('click', createChatWindow)
}

function openSettings() {
  if (chatWindow) {
    chatWindow.webContents.send('open-settings')
  } else {
    createChatWindow()
    chatWindow.webContents.once('did-finish-load', () => {
      chatWindow.webContents.send('open-settings')
    })
  }
}

// --- IPC Handlers ---
ipcMain.handle('get-config', () => loadConfig())
ipcMain.handle('save-config', (_, config) => { saveConfig(config); return true })

ipcMain.on('snail-clicked', () => createChatWindow())

ipcMain.on('start-capture', () => {
  createCaptureWindow((imageData) => {
    if (chatWindow && imageData) {
      chatWindow.webContents.send('captured-image', imageData)
    }
  })
})

ipcMain.handle('send-message', async (_, { messages, imageData }) => {
  const config = loadConfig()
  try {
    if (config.llmProvider === 'anthropic') {
      return await sendToAnthropic(messages, imageData, config)
    } else {
      return await sendToOllama(messages, imageData, config)
    }
  } catch (err) {
    return { error: err.message }
  }
})

// --- LLM Backends ---
async function sendToAnthropic(messages, imageData, config) {
  const Anthropic = require('@anthropic-ai/sdk')
  const client = new Anthropic.default({ apiKey: config.anthropicApiKey })

  const formattedMessages = messages.map((m, i) => {
    if (i === messages.length - 1 && imageData) {
      return {
        role: m.role,
        content: [
          {
            type: 'image',
            source: { type: 'base64', media_type: 'image/png', data: imageData.split(',')[1] },
          },
          { type: 'text', text: m.content },
        ],
      }
    }
    return { role: m.role, content: m.content }
  })

  const response = await client.messages.create({
    model: config.anthropicModel,
    max_tokens: 1024,
    system: 'You are SnailBuddy, a cute snail assistant living on the user\'s screen. Give short, helpful and cheerful responses.',
    messages: formattedMessages,
  })

  return { content: response.content[0].text }
}

async function sendToOllama(messages, imageData, config) {
  const { ollamaUrl, ollamaModel } = config

  const body = {
    model: ollamaModel,
    messages: [
      { role: 'system', content: 'You are SnailBuddy, a cute snail assistant living on the user\'s screen. Give short, helpful and cheerful responses.' },
      ...messages,
    ],
    stream: false,
  }

  if (imageData) {
    const lastMsg = body.messages[body.messages.length - 1]
    lastMsg.images = [imageData.split(',')[1]]
  }

  const res = await fetch(`${ollamaUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) throw new Error(`Ollama error: ${res.status} ${await res.text()}`)
  const data = await res.json()
  return { content: data.message?.content || '' }
}

// --- App Lifecycle ---
app.whenReady().then(() => {
  createSnailWindow()
  createTray()

  globalShortcut.register('CommandOrControl+Shift+S', () => {
    createChatWindow()
  })
})

app.on('window-all-closed', (e) => e.preventDefault())
app.on('will-quit', () => globalShortcut.unregisterAll())
