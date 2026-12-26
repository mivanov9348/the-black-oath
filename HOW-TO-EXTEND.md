# The Black Oath: как да разширяваме играта

Всичко, което се променя често, е в `game/data`. Това са обикновени списъци и текстове.

| Искам да променя | Файл |
|---|---|
| Глави, врагове по нивата, платформи, градове, ред на етапите | `game/data/stages.js` |
| Диалози, писма, текст на двата края | `game/data/story.js` |
| Хора, какво казват, какво продават, подаръци | `game/data/npcs.js` |
| Мечове, лъкове, удари, стоки и цени | `game/data/items.js` |
| Вторият живот: Принцът и Black King | `game/data/lives.js` |
| Всичко от версия 4: сънят, новите нива, общият финал, мисиите | `game/data/more.js` |
| Trials: етажи, реликви, начални герои | `game/data/trials.js` |
| Редки мечове, умения, видове помощници | `game/data/blades.js` |
| Редки шлемове, ризници, ръкавици и обувки | `game/data/rares.js` |
| Лице на героя: коси, цветове, бради | `LOOK` в `game/js/look.js` |
| Парчета за случайните нива | `CHUNKS` в `game/js/gen.js` |
| Какво се отключва и как | `UNLOCKS` в `game/js/meta.js` |
| Броня | `ARMOR` в `game/data/items.js` |
| Живот, точки и злато на враговете и босовете | `game/data/enemies.js` |

## Чести промени

**Нов човек в града:** добави го в `NPCS` (`npcs.js`) и сложи `['неговото_id', x]` в `npcs` на етапа (`stages.js`). `service` е `'shop'`, `'dice'`, `'cups'`, `'letters'` или липсва.

**Нова стока:** добави я в `WARES` (`items.js`) и впиши името ѝ в `wares` на търговеца.

**Нова глава или град:** копирай етап в `STAGES`, смени `id` и го сложи на мястото му в списъка. Записаните игри помнят етапа по `id`, затова не сменяй `id` на съществуващ етап.

**Нов диалог:** добави го в `TALK` и го посочи от етапа: `start` (начало), `talks` (на място x), `before` и `after` (около боса).

**Нова реликва:** добави я в `RELICS` (`trials.js`). Ако просто дава нещо веднъж, стига `take(p)`. Ако действа постоянно, питай с `rel(p,'id')` там, където е нужно.

**Нов бос, който се бие пеша:** само ред в `EN` (`enemies.js`) с `duel:[...]`. Удари: `dash`, `leap`, `wave`, `knives`, `volley`, `orbs`, `spikes`, `call`, `fade`, `ship`, `dance`, `bells`, `cut`, `guard`, `banner`, `bats`.

**Нов обикновен враг:** ред в `EN` с `like:'skel'` (или `knight`, `archer`, `wizard`, `wolf`) взема готово поведение, иска само рисунка в `DRAW`.

**Тайна стая:** `doors:[[x,y,'loot',['heart','purse']]]` в етапа. Други видове: `treasure`, `curse`, `dice`.

**Нов боец в арената:** ред в `FIGHTERS` (`game/js/arena.js`). `power` е име от `POWERS` (какво прави Y), `skin` е рисунка от `SKINS` (без нея се рисува героят от историята). Кои врагове идват и от коя секунда е в `CROWD`, а босовете са в `ARENA_BOSSES`.

**Нова арена:** ред в `PLACES` (`game/js/places.js`): име, описание и `stage` (тема, земя, платформи). Готови свойства: `planks` (дъски, които падат), `burn` (огън от двете страни), `dark` (светлините гаснат), `ice`, `stands` (публика). Всичко зависи само от `A.t`, за да е еднакво и при приятеля. Менюто с карти е за 6 места.

**Реплики в арената:** `game/data/duels.js`. Всеки боец иска ред в `SAY`, а `PAIRS` е за двойки, които се познават. Подигравката (H) и вечният резултат също са в `places.js`.

**LAN:** връзката е в `game/lan.js` (главният процес), а екраните и съобщенията в `game/js/lan.js`. Битката се смята само при домакина. Нов снаряд с картинка иска ред в `PICS` (`arena.js`), за да се вижда и при приятеля. Тест с два прозореца: `tools\node_modules\electron\dist\electron.exe tools\test-lan.js`.

**Още един живот след края:** нов списък в `lives.js`, добавен в `CAMPS` (`state.js`), и `next` към някой край в `ENDINGS` (`ui.js`).

**Съвсем нов враг или бос:** данни в `enemies.js`, поведение в `AI` или `BOSS_AI` и рисунка в `DRAW` (`game/js/foes.js`).

**Нова мисия на дъската:** ред в `MISSIONS` (`more.js`): `hero`, `d` (описание) и `stage:quest(...)`. Иска диалози `id_start` и `id_done`. `finds:5` и `find:{n,pic}` пръскат неща за събиране (картинките са в `THINGS`, `game/js/board.js`), `bosses:[]` прави разходка без бос.

**Избор в историята:** `choice` (след боса) или `offer` (преди него) в записа на боса: `{flag,title,a:[надпис,пояснение,стойност,диалог,ефект],b:[...]}`. Отговорът стои в `G.flags`.

**Съюзник:** `ally:()=>['joan']` в етапа или `help:()=>[...]` в записа на боса. Трябва само рисунка в `DRAW`.

**Ниво като друг човек (сън):** `as:{...екипировка}` в етапа. Героят си получава всичко обратно след него.

**Нова хазартна игра или услуга:** нов екран в `SCREENS` и функция в `SERVICES` (`game/js/ui.js`).

## Героят, лагерът и помощниците

**Записи:** има три героя. Всеки има свои `hero`, `save`, `run`, `stats` и `meta` (списъкът е `OWN` в `state.js`). Общи за всички са арената, дуелите и настройките. Героят е `ME` (`game/js/hero.js`). Ново поле се добавя в `newHero` и старите герои го получават сами.

**Ново ниво:** щом се сложи в списъка си, само се появява в лагера като NEW при всеки, който вече е минал историята. Силата на враговете при повторно минаване е в `foeScale` и `EXPECT`.

**Нов рядък меч:** ред в `BLADES` (`game/data/blades.js`): име, цветове, форма, описание и `ok()` (кога се печели). Ефектът е в `ON_HIT` (при удар) или в `bladeSwing`, `bladeDive`, `bladeParry`, `bladeKill` (`game/js/blades.js`). Силата идва от обикновения меч на героя, затова редките са различни, а не по-силни.

**Нов рядък предмет:** ред в `RARES` (`game/data/rares.js`) със `slot` и `ok()`. Ефектът е в `game/js/rares.js` с питане `worn(p,'id')`, рисунките са там в `drawRareHead`, `drawRareBody`, `drawRareFeet`, `HAND_C` и `drawRareFace`. Колко се носят наведнъж е в `MAX_WEAR`. Проверка: `tools\test-rares.js`.

**Нова клетва (умението на Y за собствения герой):** ред в `OATHS` (`game/data/oaths.js`) и действие `o_id` в `POWERS` (`game/js/oaths.js`). `ok()` казва кога се научава, `boss` е ходът на отражението в The House of Mirrors. Действието трябва да работи и в историята, и в арената, затова ползва `cam`, `addFx` и `smite`.

**Копие на записите:** при първо пускане на нова версия `copySaves` (`game/js/state.js`) прави копие на всички записи, преди играта да е записала нещо. Пазят се последните две. Връща се от Options в главното меню. Ново поле на героя се слага в `newHero` със стойност по подразбиране: старите герои я получават сами. Никога не сменяй `id` на ниво, меч или предмет.

**Заключен боец в арената:** `how` и `open(hero,meta)` в реда му в `FIGHTERS` (виж края на `game/js/names.js`). Веднъж отключен, остава отключен. Нов ход на бос: `MOVES.id` и `MOVE_T.id`.

**Ново умение:** ред в `PERKS` и питане с `perk(p,'id')` там, където действа.

**Нов помощник:** ред в `MATES`, поведение в `mateStep` и рисунка в `drawMate` (`game/js/mate.js`). Във всяко ниво с битки има по един пленник, мястото му се избира само.

**Героят в арената:** `game/js/champion.js`. Картата, която идва от приятеля, винаги минава през `cleanCard`.

Проверка: `tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-hero.js`, а за клетвите, новата история и старите записи `test-names.js`. За звездите, гробаря и новите оръжия `test-stars.js`.

**Звезди:** всяко ниво с бос има пет и нищо не трябва да се описва. Враговете, пленникът, скритата стая и писмата се броят сами (`game/js/stars.js`). Градове и сънища (`as`) нямат. Наградите са в `STAR_PAY`.

## Живи нива (капани, засади, голям момент)

Всяко ниво с битки е „живо“. Две възможности:

- **Само:** ако нивото няма `props`, `game/js/wildgen.js` го напълва според темата му (гора, замък, пещера, лед, вода, огън, село). Едно и също ниво винаги получава същото. Ново ниво не иска нищо допълнително.
- **Изцяло на ръка (най-доброто):** седемте нива на първата история са в `game/data/levels.js`. Там земята има стъпала и наклони (`ground` с височини), къщи и скали (`blocks`) и свои препятствия. Думите за терена са описани в `game/js/terrain.js`, а за препятствията в `game/js/hazards.js`. Правилото: препятствие от едно ниво не се повтаря в друго от същата история. Проверка: `test-terrain.js`.
- **С готови капани:** ако нивото има `props`, получава точно тях. Всички видове са описани най-горе в `game/js/wild.js`.

Големият момент се избира в `MOMENT` в `wildgen.js` или с поле `moment` на нивото: `herd`, `flood`, `snow`, `fire`, `shadow` (гонят героя), `lift` (асансьор), `gate` (затворен път с вълни) или `none`. Ако няма място за гонитба, става `gate`.

Претъркулването и забиването надолу са в `game/js/player.js`, отлитането и забавянето в `game/js/feel.js`. Проверка: `tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-wild.js`.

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
tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-arena.js
```

```powershell
tools\node_modules\electron\dist\electron.exe tools\run-in-game.js tools\test-campaign.js break
```

Вместо `break` може `crown`, `king`, `free`, `mercy`, `eternal`, `home`, `rest`, `hammer`, `run`, `run-prince` или `run-black`.

Нов `TheBlackOath.exe`:

```powershell
powershell -ExecutionPolicy Bypass -File tools\build.ps1
```

## Нова версия в GitHub

Първо напиши новото в `game/data/news.js`, най-отгоре и на английски. Играчът го вижда веднъж след обновяването. Без него тестовете спират версията.

След като промените са качени с commit, качи и етикет с нов номер. GitHub сам сглобява `.exe` и го публикува в Releases.

```powershell
git tag v5.4.0
```

```powershell
git push origin v5.4.0
```

Играта проверява Releases при всяко пускане и пита играча дали да се обнови (`game/update.js`).

## The glowing words in the menu

They are in `game/data/quotes.js`: one line, one text. A line can have a condition, for example only at Christmas. The version in the corner comes from `game/package.json`.
