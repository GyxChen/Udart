import { app, BrowserWindow, shell, ipcMain } from 'electron'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import os from 'node:os'
import { SerialPort } from 'serialport'
import fs from 'fs'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬ dist-electron
// │ ├─┬ main
// │ │ └── index.js    > Electron-Main
// │ └─┬ preload
// │   └── index.mjs   > Preload-Scripts
// ├─┬ dist
// │ └── index.html    > Electron-Renderer
//
process.env.APP_ROOT = path.join(__dirname, '../..')

export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')
export const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

// Disable GPU Acceleration for Windows 7
if (os.release().startsWith('6.1')) app.disableHardwareAcceleration()

// Set application name for Windows 10+ notifications
if (process.platform === 'win32') app.setAppUserModelId(app.getName())

if (!app.requestSingleInstanceLock()) {
  app.quit()
  process.exit(0)
}

let win: BrowserWindow | null = null
const preload = path.join(__dirname, '../preload/index.mjs')
const indexHtml = path.join(RENDERER_DIST, 'index.html')

async function createWindow() {
  win = new BrowserWindow({
    title: 'udart',
    height:800,
    width:1200,
    useContentSize:true,
    icon: path.join(process.env.VITE_PUBLIC, 'favicon.ico'),
    webPreferences: {
      preload,
      // Warning: Enable nodeIntegration and disable contextIsolation is not secure in production
      // nodeIntegration: true,

      // Consider using contextBridge.exposeInMainWorld
      // Read more on https://www.electronjs.org/docs/latest/tutorial/context-isolation
      // contextIsolation: false,
    },
  })

  if (VITE_DEV_SERVER_URL) { // #298
    win.loadURL(VITE_DEV_SERVER_URL)
    // Open devTool if the app is not packaged
    // win.webContents.openDevTools() //devtool
  } else {
    win.loadFile(indexHtml)
  }

  // Test actively push message to the Electron-Renderer
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', new Date().toLocaleString())
  })

  // Make all links open with the browser, not with the application
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:')) shell.openExternal(url)
    return { action: 'deny' }
  })
  // win.webContents.on('will-navigate', (event, url) => { }) #344
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  win = null
  if (process.platform !== 'darwin') app.quit()
})

app.on('second-instance', () => {
  if (win) {
    // Focus on the main window if the user tried to open another
    if (win.isMinimized()) win.restore()
    win.focus()
  }
})

app.on('activate', () => {
  const allWindows = BrowserWindow.getAllWindows()
  if (allWindows.length) {
    allWindows[0].focus()
  } else {
    createWindow()
  }
})

// New window example arg: new windows url
ipcMain.handle('open-win', (_, arg) => {
  const childWindow = new BrowserWindow({
    webPreferences: {
      preload,
      nodeIntegration: true,
      contextIsolation: false,
    },
  })

  if (VITE_DEV_SERVER_URL) {
    childWindow.loadURL(`${VITE_DEV_SERVER_URL}#${arg}`)
  } else {
    childWindow.loadFile(indexHtml, { hash: arg })
  }
})

// henc
// ######################################################################## 端口 #########################################
let port:SerialPort = null;

//接收消息的debounce时间控制
let debounceTimer = null;
let receiveData:ArrayBuffer|null = null;
/**
 * 数据监听回调
 * @param data 
 */
function listenData(data:ArrayBuffer) {
  //添加arraybuffer数据
  const push = (target:ArrayBuffer,nab:ArrayBuffer)=>{
    if(target == null) return nab;
    const len = target.byteLength + nab.byteLength;
    const ab = new ArrayBuffer(len);
    const arrNew = new Uint8Array(ab);
    const arrTarget = new Uint8Array(target);
    const arrNab = new Uint8Array(nab);
    for(let i = 0; i < arrNew.length; i ++){
      const j = i - arrTarget.length;
      if(j >= 0) arrNew[i] = arrNab[j];
      else arrNew[i] = arrTarget[i]
    }
    return ab;
  }
  receiveData = push(receiveData,data);
  //定时发送数据
  if(debounceTimer){
    clearTimeout(debounceTimer);
  }
  debounceTimer = setTimeout(() => {
    win && win.webContents.send("portReceiveData",receiveData)
    receiveData = null;
  }, 10);
}
/**
 * 端口关闭回调
 * @param e 
 */
function onPortClose(e:any){
  win.webContents.send("portClose")
}
ipcMain.handle('updateBaud',(e,baudRate)=>{
  return new Promise((r,j)=>{
    port.update({
      baudRate
    },(err)=>{
      if(err){
        j(err);
      }else{
        r(true);
      }
    })
  })
})
ipcMain.handle('refreshPorts',async ()=>{
  return SerialPort.list();
})
ipcMain.handle('closePort',async (e,config)=>{
  if(!port) return;
  port['closeSync'] = function(){
    return new Promise((r,j)=>{
      this.close(function (err) {
        if (err) {
          console.log('close fail',err);
          j(err);
          return;
        }
        r(true);
      })
    })
  }.bind(port);
  await (port as any).closeSync();
})
ipcMain.handle('openPort',async (e,config)=>{
  config = JSON.parse(config)
  port = new SerialPort({path:config.path,  baudRate: config.baud ,autoOpen:false});
  port['openSync'] = function(){
    return new Promise((r,j)=>{
      this.open(function (err) {
        if (err) {
          console.log('open fail',err);
          j(err);
          return;
        }
        port.on('data', listenData);
        port.on('close',onPortClose);
        r(true);
      })
    })
  }.bind(port);
  await (port as any).openSync();
})
ipcMain.handle('portWriteData',async (e,data)=>{
  port.write(data);
})
// ################################################################################### 文件系统 ###########################

/**
 * 获取路径下文件名
 */
ipcMain.handle('readDir',async (e,path)=>{
  if(!fs.existsSync(path)){
    try {
      fs.mkdirSync(path, { recursive: true });
    } catch (error) {
      return Promise.reject("路径创建失败");
    }
  }
  return new Promise((r,j)=>{
    return fs.readdir(path,(err,files)=>{
    if(err) j(err);
    r(files);
  })
  })
})
/**
 * 文件读取
 */
ipcMain.handle('readFile',async (e,path)=>{
  return new Promise((r,j)=>{
    fs.readFile(path, 'utf8', (err, data) => {
        if (err) {
          j(err);
        }
        r(data);
    });
  })
});
/**
 * 打开脚本文件夹
 */
ipcMain.handle('openFileExplorer',async (e,p)=>{
  let appPath = app.getAppPath();
  if(appPath.includes('app.asar')){
    appPath = path.join(appPath,"../../")
  }else{
    appPath += "/";
  }
  // const appPath = app.getAppPath().split("\\").slice(0,-2).join('\\');
  shell.openPath(`${appPath}${p}`);
});
/**
 * 打开脚本文件
 */
ipcMain.handle('openScriptFile',async (e,p)=>{
  let appPath = app.getAppPath();
  if(appPath.includes('app.asar')){
    appPath = path.join(appPath,"../../")
  }else{
    appPath += "/"
  }
  return shell.openExternal(`${appPath}${p}`)
})