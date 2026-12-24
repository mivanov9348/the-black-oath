'use strict';
// Desktop window of the game
const {app,BrowserWindow,Menu,ipcMain}=require('electron'),path=require('path'),lan=require('./lan.js'),{updater}=require('./update.js');
app.setPath('userData',process.env.BLACKOATH_DATA||path.join(app.getPath('appData'),'The Black Oath'));
if(!app.requestSingleInstanceLock())app.quit();
else{
  let win;
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{
    Menu.setApplicationMenu(null);
    win=new BrowserWindow({width:1280,height:720,fullscreen:!process.env.BLACKOATH_WINDOWED,backgroundColor:'#07060a',icon:path.join(__dirname,'icon.ico'),show:false,
      webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,devTools:false,additionalArguments:['--game-version='+require('./package.json').version],preload:path.join(__dirname,'preload.js')}});
    lan.listen(ipcMain);lan.attach(win.webContents,require('./package.json').version);
    const up=updater((t,d)=>{if(!win.isDestroyed())win.webContents.send('update',t,d)},require('./package.json').version,process.env.BLACKOATH_EXE,()=>{app.releaseSingleInstanceLock();app.quit()});
    ipcMain.on('update',(e,c)=>{if(e.sender===win.webContents&&Object.hasOwn(up,c))up[c]()});
    win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
    win.webContents.on('will-navigate',e=>e.preventDefault());
    win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
    win.once('ready-to-show',()=>win.show());
    win.loadFile(path.join(__dirname,'index.html'));
  });
  app.on('window-all-closed',()=>app.quit());
}
