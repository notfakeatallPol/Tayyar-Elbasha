# طيّر الباشا • 2.2 web source

This is the editable project for the optimized web release. Open this folder in VS Code or Codex. No account credentials are needed.

## Run locally
Install Node.js 20 or later with npm, and Python 3.10 or later with the python command on PATH. Run these commands in the project folder.

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:8080/ in your browser. Stop the server with Ctrl+C. Rebuild after editing and refresh the browser. The server always serves dist/. Avoid enabling the optional offline copy while developing to simplify cache management.

## Edit
- src/game.js handles input, physics, shop, saves and screenshots.
- src/scenes.js manages tools, animation sequences, dialogue, reactions and combos.
- src/motion.js draws the character, clothes and effects.
- src/art.js maps the graphics and resolution upgrades.
- src/sound.js handles Web Audio, timing, soundboard and imported clips.
- src/style.css and src/index.html are build templates. Edit the stage markup in the template. build.py inserts the production tags, filenames and loading code.
- boot.js and splash.html handle loading. sw.js handles the optional offline installation.
- tracker.js and src/visits.js configure GoatCounter. Both point at the existing public account.

## Test
```sh
npm test
python check_release.py
```
The tests rebuild and exercise the engine, counter and offline cache. The optional hash check compares the generated site to the original 2.2 release. Changes after editing are expected. The generated dist/ folder works with a static HTTP server. The build regenerates dist/ and tmp/full.js. Changes made inside those outputs will be lost.

## Media
The ready-to-use media/ files are included. Normal builds read clip timing and credits from originals/audio/ and need no media encoders. Keep names unique across media files. For new clips use mono PCM16 WAV at 24 kHz and update originals/audio/manifest.json.

Optional media regeneration on Linux or WSL requires FFmpeg with libmp3lame, ImageMagick with WebP support (convert and montage), and Python packages fonttools and brotli. Move the old media/ folder aside to force all assets to regenerate. Run the following in order.

```sh
python -m pip install fonttools brotli
python -X utf8 media.py
python -X utf8 compact.py
npm run build
python -X utf8 verify.py
```

Encoder versions may change the output hashes. Keep the supplied media files to reproduce the release exactly. The font license is in originals/font-license.txt.
