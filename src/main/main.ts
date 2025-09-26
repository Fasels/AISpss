import { app, shell, BrowserWindow, ipcMain, Tray, Menu} from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

let mainWindow: BrowserWindow
let tray: Tray | null = null

// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
function creatTray() {
  tray = new Tray(join(__dirname, '../../resources/icon.png')) //新建Tray，并把图标放在Tray上
  //定义托盘右键菜单
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Exit',
      click: () => app.quit(),
      accelerator: 'Command+Q'
    }
  ])
  //设置Tray属性
  tray.setToolTip('Chatbox') // 鼠标悬停时显示提示
  tray.setContextMenu(contextMenu) // 右键点击弹出菜单
  //返回Tray
  return tray
}

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC test
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})



app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

