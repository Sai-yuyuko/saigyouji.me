// Rebuild local.js after changing the game modules or chart. Run from the repository root:
// npx esbuild@0.25.12 rhythm/local-entry.js --bundle --minify --outfile=rhythm/local.js
import { openGame } from "./game.js";
import chart from "./chart.json";

// Keep the API on this script element so a local preview adds no globals.
document.currentScript.game = { openGame, chart };
