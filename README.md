# Monument Studio

A standard Vite + React + TypeScript app with a React Three Fiber studio intro: extruded lettering, art deco architecture, sweeping searchlights, three palettes, and a 12-second camera move. No audio is bundled.

## Development

Requires Node.js 22.13 or newer.

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

The build type-checks the app and writes static HTML, JavaScript, CSS, and assets to `dist/`. The output can be served by any static web host.

For Netlify, set the build command to `npm run build` and publish directory to `dist`. No server runtime, adapter, or environment variables are required.

## Project structure

- `index.html`: HTML entry point and page metadata.
- `src/main.tsx`: mounts React.
- `src/App.tsx`: editor and preview interface.
- `src/components/IntroScene.tsx`: reusable 3D scene.
- `src/index.css`: app styles, using Tailwind CSS for the UI controls.
- `src/lib/monument-font.json`: bundled Noto Sans Bold outlines.
- `public/`: static assets and font license.

## Custom text

Edit `INITIAL_LINES` in `src/App.tsx`, or use the scene:

```tsx
import IntroScene from '@/components/IntroScene';

<IntroScene
    lines={['21st', 'CENTURY', 'SUCKS']}
    palette="rose"
    playing={true}
    replay={0}
    searchlights={true}
/>;
```

The string array is ordered top to bottom. The editor supports 1–5 lines and up to 24 characters per line. The first line is taller; lettering fits automatically. Latin and Cyrillic lettering are supported, including Russian, Ukrainian, Belarusian, Bulgarian, Serbian, and Macedonian. Decomposed letters are normalized before rendering. Unsupported glyphs appear as question marks.

Increment `replay` to restart. Optional `onProgress` receives 0–1. After the intro, drag to orbit and scroll to zoom. Pause stops both the camera and searchlights. Reduced-motion preferences disable autoplay.

## Export as video

The "Export as video" button in the editor renders the 12-second intro frame by frame in a hidden scene at the chosen quality (480p, 720p or 1080p) and encodes it in the browser with ffmpeg.wasm (`@ffmpeg/ffmpeg`, single-threaded core, so no cross-origin isolation headers are needed). The result downloads as `monument-intro.mp4` (H.264, 30 fps). Expect well under a minute at 720p and a few minutes at 1080p; the ~30 MB ffmpeg core is fetched only on first export.

## Font

All supported characters use Noto Sans Bold. Its complete character map is baked into `src/lib/monument-font.json`, with one consistent set of proportions. No runtime font downloads are needed. See `public/FONT-LICENSE.txt` for the SIL Open Font License.

Regenerate with `node scripts/generate-monument-font.mjs /path/to/NotoSans-Bold.ttf`. The converter is a development dependency only.

## Checks and formatting

```sh
npm test
npm run lint
npm run format:check
```

Run `npm run format` to format source. Four-space indentation is configured in `.oxfmtrc.json`.
