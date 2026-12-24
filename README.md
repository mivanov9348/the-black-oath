# The Black Oath

A medieval side-scrolling action game for Windows. You start as a boy in a shirt with a cheese dagger, choose your name, and find or buy every piece of armour on the way.

- **The Black Oath**: a prologue and six chapters, towns with merchants and games of chance, hidden letters, secret rooms and two endings
- **A second life**: go on as the Prince with a falcon, or as the Black King who pays with blood. Each has its own story, bosses and two more endings
- **Trials of the Oath**: six floors that change every time, one life, relics to collect and things to unlock
- **Statistics** for every level, every story and all time, and a chronicle of the lives you have finished
- Blood can be switched off in Options

**[Download the game](https://github.com/mivanov9348/the-black-oath/releases/latest)**: get `TheBlackOath.exe` and double-click it.

## Controls

| Key | Action |
|---|---|
| Left / Right | Move |
| Up | Jump, press twice to jump higher |
| Ctrl | Crouch |
| Back + strike | Turn around and hit at once |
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
