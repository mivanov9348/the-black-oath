'use strict';
// The only door between the page and the network: see lan.js
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('lan',{cmd:(c,a,b)=>ipcRenderer.send('lan',c,a,b),on:f=>{ipcRenderer.on('lan',(e,t,d)=>f(t,d))}});
contextBridge.exposeInMainWorld('gameVersion',(process.argv.find(a=>a.startsWith('--game-version='))||'').slice(15));
// New versions: see update.js
contextBridge.exposeInMainWorld('updater',{cmd:c=>ipcRenderer.send('update',c),on:f=>{ipcRenderer.on('update',(e,t,d)=>f(t,d))}});
