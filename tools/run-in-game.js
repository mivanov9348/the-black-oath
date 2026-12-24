// Runs a script inside the game without showing a window:  electron run-in-game.js <script.js> [argument]
// The script's result is printed. Calls to shot('name') in the script are saved as PNG files.
const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),os=require('os');
const [script,arg='']=process.argv.slice(2),data=fs.mkdtempSync(path.join(os.tmpdir(),'blackoath-test-'));
app.setPath('userData',data);app.disableHardwareAcceleration();
app.whenReady().then(async()=>{
  const w=new BrowserWindow({show:false,width:1280,height:720,webPreferences:{backgroundThrottling:false}}),errors=[];
  w.webContents.on('console-message',e=>{if(e.level==='error'||e.level==='warning')errors.push(e.message+' @'+e.lineNumber)});
  try{
    await w.loadFile(path.join(__dirname,'..','game','index.html'));
    const r=await w.webContents.executeJavaScript(`(()=>{const ARG=${JSON.stringify(arg)},shots_={};function shot(n){draw();shots_[n]=cv.toDataURL('image/png')};let out;try{out=(()=>{${fs.readFileSync(script,'utf8')}})()}catch(e){out='EXCEPTION '+e.stack}return{out,shots:shots_}})()`);
    console.log(typeof r.out==='string'?r.out:JSON.stringify(r.out,null,1));
    const dir=process.env.SHOTS||data;for(const n in r.shots)fs.writeFileSync(path.join(dir,n+'.png'),Buffer.from(r.shots[n].split(',')[1],'base64'));
  }catch(e){console.log('FAILED '+e.stack)}
  if(errors.length)console.log('CONSOLE '+errors.join('\n'));
  app.exit(0);
});
app.on('quit',()=>{});
