# Arcade Explorers

Educational arcade games for children under 10. Children learn about space and the ocean by playing: every mission teaches three short facts, then checks what they remember with one picture question.

- **Made for young learners:** two levels (ages 4 to 6 and 7 to 9), short sentences, and facts read aloud for children who cannot read yet.
- **Kind by design:** no violence and no "game over". A wrong answer gets "Good try! Have another look."
- **Safe:** no ads, no accounts and no data collection. Stickers and settings are saved on the device only.
- **Easy to play:** runs in the browser on phones and tablets, held upright or sideways, and works offline after the first visit.

## Games

**Earth Defenders** (ready): steer a rocket, clear space rocks and send cheeky aliens home in bubbles. Each mission (Earth, Mars, Jupiter, Saturn, Pluto, the Sun) has three fact stars, one picture question and a planet sticker. There are two levels: Little Explorer (ages 4 to 6) and Space Captain (ages 7 to 9).

**Ocean Rescue** (ready): steer a submarine, pick up litter so the water turns clear, and help sea animals, who then swim along with you. Nothing is shot at; jellyfish and pufferfish just need space. Missions: turtle, clownfish, octopus, dolphin, blue whale and anglerfish, each with three facts, one picture question and a sticker.

**Coming soon:** Garden Catch, Number Pop, Dino Dash.

## Run it

There is nothing to install or build. Serve the folder and open http://localhost:8000:

    python3 -m http.server 8000

Steer with a finger, the mouse, the arrow keys or WASD. Press P or Escape to pause.

## Where things are

| File | What it holds |
|---|---|
| `js/data.js`, `js/data-sea.js` | Facts, stories and quiz questions for each game |
| `js/games.js` | The list of games and the words on their screens. Add new games here |
| `js/art.js`, `js/art-sea.js` | Every drawing |
| `js/sound.js` | Saved progress, sounds, music, read-aloud voice |
| `js/engine.js` | What the games share: steering, rotation, shields, facts, game loop |
| `js/space.js`, `js/sea.js` | Each game's rules, obstacles and difficulty settings (`tune`) |
| `js/main.js` | Menus, quiz and stickers |
| `sw.js` | Offline support. Add new files to its list, and change the `CACHE` name when you release |

The Fredoka font is used under the SIL Open Font License (`fonts/FREDOKA-LICENSE.txt`).
