# Arcade Explorers

Friendly arcade games for children under 10. They run in the browser on phones and tablets, held upright or sideways, and work offline after the first visit. There are no ads, no accounts and no data collection. Stickers and settings are saved on the device only.

## Games

**Earth Defenders** (ready): steer a rocket, clear space rocks and send cheeky aliens home in bubbles. Each mission (Earth, Mars, Jupiter, Saturn, Pluto, the Sun) has three fact stars, one picture question and a planet sticker. There are two levels: Little Explorer (ages 4 to 6) and Space Captain (ages 7 to 9).

**Coming soon:** Ocean Rescue, Garden Catch, Number Pop, Dino Dash.

## Run it

There is nothing to install or build. Serve the folder and open http://localhost:8000:

    python3 -m http.server 8000

Steer with a finger, the mouse, the arrow keys or WASD. Press P or Escape to pause.

## Where things are

| File | What it holds |
|---|---|
| `js/data.js` | All facts, stories and quiz questions |
| `js/art.js` | Every drawing |
| `js/sound.js` | Saved progress, sounds, music, read-aloud voice |
| `js/defenders.js` | The Earth Defenders flying game and its difficulty settings (`TUNE`) |
| `js/main.js` | Menus, quiz and stickers |
| `sw.js` | Offline support. Add new files to its list, and change the `CACHE` name when you release |

The Fredoka font is used under the SIL Open Font License (`fonts/FREDOKA-LICENSE.txt`).
