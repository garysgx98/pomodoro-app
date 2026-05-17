const { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage, screen } = require('electron')
const path = require('path')

const isDev = process.env.NODE_ENV === 'development'

let mainWindow = null
let tray = null
let alwaysOnTop = true

function createWindow() {
  const { width: sw, height: sh } = screen.getPrimaryDisplay().workAreaSize

  mainWindow = new BrowserWindow({
    width: 360,
    height: 480,
    x: sw - 380,
    y: 40,
    // 无边框 + 原生 macOS 毛玻璃
    frame: false,
    transparent: true,
    vibrancy: 'under-window',          // macOS 毛玻璃材质
    visualEffectState: 'active',
    titleBarStyle: 'customButtonsOnHover',
    resizable: false,
    alwaysOnTop: alwaysOnTop,
    hasShadow: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const url = isDev
    ? 'http://localhost:5173'
    : `file://${path.join(__dirname, '../dist/index.html')}`

  mainWindow.loadURL(url)

  mainWindow.on('closed', () => { mainWindow = null })
}

function createTray() {
  // 用文字生成一个极简托盘图标（16x16 黑色方块占位）
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAABASURBVDiNY/j/n+E/AxUBExWNGRgY/lPDAAaGUQNGDRg1YNSAUQNGDRg1YNSAUQNGDRg1YNSAUQNGDWAAADqUBQGOUaNJAAAAAElFTkSuQmCC'
  )
  icon.setTemplateImage(true)

  tray = new Tray(icon)
  tray.setToolTip('番茄钟')

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => { mainWindow?.show(); mainWindow?.focus() },
    },
    {
      label: alwaysOnTop ? '取消置顶' : '窗口置顶',
      click: () => {
        alwaysOnTop = !alwaysOnTop
        mainWindow?.setAlwaysOnTop(alwaysOnTop)
        createTrayMenu()
      },
    },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ])
  tray.setContextMenu(contextMenu)

  // 点击托盘图标切换窗口显示/隐藏
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })
}

function createTrayMenu() {
  const menu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => { mainWindow?.show(); mainWindow?.focus() },
    },
    {
      label: alwaysOnTop ? '取消置顶 ✓' : '窗口置顶',
      click: () => {
        alwaysOnTop = !alwaysOnTop
        mainWindow?.setAlwaysOnTop(alwaysOnTop)
        createTrayMenu()
      },
    },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() },
  ])
  tray?.setContextMenu(menu)
}

// IPC: 渲染进程请求窗口操作
ipcMain.on('window-close', () => mainWindow?.hide())
ipcMain.on('window-minimize', () => mainWindow?.minimize())
ipcMain.on('toggle-always-on-top', () => {
  alwaysOnTop = !alwaysOnTop
  mainWindow?.setAlwaysOnTop(alwaysOnTop)
  mainWindow?.webContents.send('always-on-top-changed', alwaysOnTop)
  createTrayMenu()
})
ipcMain.handle('get-always-on-top', () => alwaysOnTop)

app.whenReady().then(() => {
  createWindow()
  createTray()
  createTrayMenu()
})

app.on('window-all-closed', () => {
  // macOS 惯例：关闭所有窗口不退出 app，保留托盘
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (!mainWindow) createWindow()
})
