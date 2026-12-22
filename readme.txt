Game Title: Neon Vortex

Overview:
Neon Vortex is a web-based tunnel-flight arcade game built with HTML5 Canvas, CSS, and JavaScript.
Players orbit a Striker around a central Axis to dodge incoming Hex-Gates as tunnel speed and twist increase.

Controls:
- Left Arrow / A: Orbit counter-clockwise
- Right Arrow / D: Orbit clockwise
- Space / Enter: Start or restart a run
- Menu / Corner Controls: Open the Striker Shop (SKINS), toggle Gate color mode (Rainbow / Custom), pick Gate or Striker colors, and toggle ambient sound (SOUND: ON/OFF).

Scoring & VP Economy:
- Score increases at 500 points per second (1,000 points every 2 seconds), smoothly interpolated in the HUD.
- VP reward: 100 VP per 1,000 points scored at the end of a run.
- Striker Shop tiers: Arrow (0), Diamond (2,000), Star (3,500), Cash $ (5,000), Heart (6,500), Crown (8,000), Comet (12,000), Infinity (16,000), Eclipse (22,000), and Prism (30,000 VP).

Visuals & Audio:
- Midnight-blue space backdrop with twinkling stars and outer planets.
- Toggleable Hex-Gate glow (Rainbow cycling or Custom color picker) and customizable Striker colors (presets, custom hex, or Auto).
- Built-in Web Audio API ambient space drone (no external audio files required).

Storage & Running:
- Personal best score, VP balance, owned/equipped skins, color settings, and sound state are saved in localStorage with safe fallbacks if storage is restricted.
- Keep index.html, style.css, and script.js in the same folder and open index.html via your hosted link or browser.