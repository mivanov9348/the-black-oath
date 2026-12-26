# The Black Oath

A medieval side-scrolling action game for Windows. You make your own hero, start in a shirt with a cheese dagger, and find or buy every piece of armour on the way.

- **Your own hero**: three places for three heroes. Choose hair, eyes, skin, beard and marks, and keep the hero for ever: gear, gold, levels and blades stay after every ending
- **Levels and skills**: thirty levels, points for strength, vitality and agility, and a new skill every five levels
- **Your oath**: nine powers for a full bar of rage, from a rain of arrows to a shadow that strikes from behind. Change it in the camp whenever you like
- **Seventeen rare and legendary blades**, each with its own effect: ice that shatters, lightning that jumps, fire that spreads, a star that falls from the sky
- **Twelve pieces of rare gear**: a crown that hurts whoever hits you, bells that stun, a coat of ravens, boots that jump on clouds. Wear two at a time, and see them on your hero
- **Companions**: hire a swordsman, a bowman, a shieldbearer or a healer. They have names, and when they fall, they are gone. Free captives in the levels to meet new ones
- **The camp**: play any level again with enemies as strong as you are, change your blade, choose the next story
- **The Black Oath**: a prologue, six chapters and a dream of the feast where it all began, towns with merchants and games of chance, hidden letters, secret rooms and two endings
- **A second life**: go on as the Prince with a falcon, or as the Black King who pays with blood. Each has its own story, bosses, choices and endings: learn to parry from Musashi, fight beside Joan of Arc, and dine with a count who still sets a plate for his wife
- **The Rebel**: keep the crown to the end, and a child comes to take it from the king you used to be, with your name and your strength
- **The Thousand and First**: one last story for whoever has lived both lives, and one empty chair
- **The Names on the Wall**: somebody knocks on the wall with the names of your fallen companions, from the inside. A road full of people who only look, a house of mirrors where you walk one second late, one long table, and three endings
- **The Gravedigger**: after a thousand years somebody had to bury everybody. He was too slow once, and now he digs first. Graves that open under your feet, a horseman who looks for his head, Spartacus, and three endings
- **Stars**: up to five for every level with a boss, shown only when the boss has fallen: for the enemies, for the secrets, for never falling. They bring gold and points, a new oath and a new weapon. With a single star you lose a part of the gold from that level
- **The Notice Board**: fifteen short missions for heroes who have finished their story
- **Trials of the Oath**: six floors that change every time, one life, relics to collect and things to unlock
- **Seven roads, no two alike**: the first story is built by hand, and every level has its own ground and its own dangers: a burning village with rolling carts, a forest that hunts whoever stands still, a tide, castle gates with levers, wind on the ice, stones that sink in lava, a hall that falls apart
- **Levels that fight back**: ropes to cut, barrels, traps and ambushes, and one big moment in most levels: outrun an avalanche, a flood or a stampede, hold a gate, ride a lift full of enemies
- **The Arena**: pick one of twenty-two fighters, even a boss or Marta with her pan (seven of them have to be met in the story first), or bring your own hero just as he is in the story, pick your lives, and fight endless waves for points. Rolling and the dive work here too, also in LAN duels: a dive from high takes two hearts, a miss leaves your sword stuck in the ground
- **Five arenas to choose from**: a bridge with breaking planks, a burning village, a hall where the candles go out, a frozen lake and the old arena. Fighters talk before a duel, mock each other, and the game remembers every duel against every friend
- **LAN**: in the Arena two players on the same network can fight together or against each other, also with their own heroes. In a duel everybody is equally strong, unless both of you want no rules
- **Statistics** for every level, every story and all time, and a chronicle of the lives you have finished
- Blood can be switched off in Options

**[Download the game](https://github.com/mivanov9348/the-black-oath/releases/latest)**: get `TheBlackOath.exe` and double-click it. When a new version is released, the game asks if you want to update (it checks GitHub at every start).

## Controls

| Key | Action |
|---|---|
| Left / Right | Move |
| Up | Jump, press twice to jump higher |
| Ctrl | Crouch |
| Space | Roll, nothing can hit you while you roll |
| Down + Q in the air | Dive with the sword down, bounce off an enemy |
| Q just in time | Parry |
| Back + strike | Turn around and hit at once |
| Q W E R | Quick, heavy, thrust and whirlwind attacks |
| T | Bow (limited arrows) |
| Y | Rage: the oath of your hero |
| U | Drink a potion |
| Enter | Talk, set a captive free |
| 0 in the Arena | Change the blade of your own hero |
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
