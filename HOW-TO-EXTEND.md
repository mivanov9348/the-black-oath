# The Black Oath: как да разширяваме играта

Всичко, което се променя често, е в `game/data`. Това са обикновени списъци и текстове.

| Искам да променя | Файл |
|---|---|
| Глави, врагове по нивата, платформи, градове, ред на етапите | `game/data/stages.js` |
| Диалози, писма, текст на двата края | `game/data/story.js` |
| Хора, какво казват, какво продават, подаръци | `game/data/npcs.js` |
| Мечове, лъкове, удари, стоки и цени | `game/data/items.js` |
| Живот, точки и злато на враговете и босовете | `game/data/enemies.js` |

## Чести промени

**Нов човек в града:** добави го в `NPCS` (`npcs.js`) и сложи `['неговото_id', x]` в `npcs` на етапа (`stages.js`). `service` е `'shop'`, `'dice'`, `'cups'`, `'letters'` или липсва.

**Нова стока:** добави я в `WARES` (`items.js`) и впиши името ѝ в `wares` на търговеца.

**Нова глава или град:** копирай етап в `STAGES`, смени `id` и го сложи на мястото му в списъка. Записаните игри помнят етапа по `id`, затова не сменяй `id` на съществуващ етап.

**Нов диалог:** добави го в `TALK` и го посочи от етапа: `start` (начало), `talks` (на място x), `before` и `after` (около боса).

**Нов враг или бос:** данни в `enemies.js`, поведение в `AI` или `BOSS_AI` и рисунка в `DRAW` (`game/js/foes.js`).

**Нова хазартна игра или услуга:** нов екран в `SCREENS` и функция в `SERVICES` (`game/js/ui.js`).

## Проверка и нов .exe

Командите се пускат от главната папка на играта.

Проверка дали всички имена и препратки съществуват:

```powershell
tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-data.js
```

Проверка на магазини, запис, зарове и писма:

```powershell
tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-rules.js
```

Бот изиграва цялата история:

```powershell
tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-campaign.js break
```

Нов `TheBlackOath.exe`:

```powershell
powershell -ExecutionPolicy Bypass -File tools\build.ps1
```

## Нова версия в GitHub

След като промените са качени с commit, качи и етикет с нов номер. GitHub сам сглобява `.exe` и го публикува в Releases.

```powershell
git tag v2.1.0
```

```powershell
git push origin v2.1.0
```
