'use strict';
// Desktop window of the game
const {app,BrowserWindow,Menu}=require('electron'),path=require('path');
app.setPath('userData',process.env.BLACKOATH_DATA||path.join(app.getPath('appData'),'The Black Oath'));
if(!app.requestSingleInstanceLock())app.quit();
else{
  let win;
  app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
  app.whenReady().then(()=>{
    Menu.setApplicationMenu(null);
    win=new BrowserWindow({width:1280,height:720,fullscreen:!process.env.BLACKOATH_WINDOWED,backgroundColor:'#07060a',icon:path.join(__dirname,'icon.ico'),show:false,
      webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,devTools:false}});
    win.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.key==='F11'){win.setFullScreen(!win.isFullScreen());e.preventDefault()}});
    win.webContents.on('will-navigate',e=>e.preventDefault());
    win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
    win.once('ready-to-show',()=>win.show());
    win.loadFile(path.join(__dirname,'index.html'));
  });
  app.on('window-all-closed',()=>app.quit());
}
