# The Black Oath

A medieval side-scrolling action game for Windows. One knight against a cursed kingdom: six chapters, three towns with merchants and games of chance, hidden letters and two endings.

**[Download the game](https://github.com/mivanov9348/the-black-oath/releases/latest)**: get `TheBlackOath.exe` and double-click it.

## Controls

| Key | Action |
|---|---|
| Left / Right | Move |
| Up | Jump, press twice to jump higher |
| Ctrl | Crouch |
| Q W E R | Quick, heavy, thrust and whirlwind attacks |
| T | Bow (limited arrows) |
| Y | Rage |
| U | Drink a potion |
| Enter | Talk |
| P / Esc | Pause |
| F11 | Full screen |

## Build TheBlackOath.exe

Needs Windows and Node.js.

```powershell
cd tools
npm install
node node_modules/electron/install.js
powershell -ExecutionPolicy Bypass -File build.ps1
```

How to add chapters, people and items: [HOW-TO-EXTEND.md](HOW-TO-EXTEND.md) (in Bulgarian).
