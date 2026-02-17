---
name: ascii-art
description: Convert a GIF or image into an animated ASCII art React component with background removal, pixel font, and 3D effects
argument-hint: [image-path]
disable-model-invocation: true
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
---

# ASCII Art Generator

Convert a GIF or image file into an animated ASCII art React component for Next.js projects.

## Input

The user provides a path to a GIF or image: `$ARGUMENTS`

## Steps

### 1. Copy the image to `public/`

Copy the provided image to the project's `public/` directory:
```
cp $ARGUMENTS public/ascii-source.gif
```

### 2. Install dependencies

Ensure `gifuct-js` is installed for GIF frame extraction:
```
npm install gifuct-js
```

### 3. Create or update the AsciiArt component

Create `app/components/AsciiArt.tsx` — a client component that:

- Uses `gifuct-js` (`parseGIF`, `decompressFrames`) to extract all frames from the GIF
- Uses two hidden `<canvas>` elements: one for compositing at GIF resolution, one for scaling to ASCII resolution
- For each frame:
  - Composites the frame patch onto the temp canvas at the correct position
  - Scales down to ASCII resolution on the main canvas
  - Reads pixel data and converts each pixel to an ASCII character based on luminance
- Removes background pixels using a brightness cutoff (default 235 — filters white/near-white)
- Transparent pixels (`alpha < 128`) become spaces
- Uses a 70-character ASCII luminance ramp: `" .'^\",;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$"`
- Animates through frames at 12fps using `requestAnimationFrame`
- Renders using `<pre>` tags with a pixel font (Press Start 2P via CSS variable `--font-press-start`)
- Includes a subtle blurred glow layer behind the main text for depth
- Shows a loading spinner while decoding frames

#### Component props:

```typescript
interface AsciiArtProps {
  gifSrc: string;           // Path to GIF in public/
  width?: number;           // ASCII columns (default: 150)
  fontSize?: number;        // Font size in px (default: 4)
  brightnessCutoff?: number; // Background removal threshold 0-255 (default: 235)
}
```

#### Brightness-to-ASCII conversion:

```typescript
const ASCII_CHARS = " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

function pixelToAscii(brightness: number): string {
  const index = Math.floor((brightness / 255) * (ASCII_CHARS.length - 1));
  return ASCII_CHARS[index];
}
```

#### GIF frame compositing logic:

```typescript
for (let i = 0; i < frames.length; i++) {
  const frame = frames[i];
  if (frame.disposalType === 2) tempCtx.clearRect(0, 0, gifWidth, gifHeight);

  const imageData = new ImageData(new Uint8ClampedArray(frame.patch), frame.dims.width, frame.dims.height);
  const patchCanvas = document.createElement("canvas");
  patchCanvas.width = frame.dims.width;
  patchCanvas.height = frame.dims.height;
  patchCanvas.getContext("2d")!.putImageData(imageData, 0, 0);
  tempCtx.drawImage(patchCanvas, frame.dims.left ?? 0, frame.dims.top ?? 0);

  ctx.clearRect(0, 0, asciiWidth, asciiHeight);
  ctx.drawImage(tempCanvas, 0, 0, gifWidth, gifHeight, 0, 0, asciiWidth, asciiHeight);
  // Then read pixels and convert to ASCII...
}
```

#### Background removal per pixel:

```typescript
const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
if (a < 128 || brightness > brightnessCutoff) {
  ascii += " "; // transparent or white background
} else {
  ascii += pixelToAscii(brightness);
}
```

### 4. Ensure pixel font is loaded

In `app/layout.tsx`, import `Press_Start_2P` from `next/font/google`:

```typescript
import { Press_Start_2P } from "next/font/google";

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
});
```

Add `${pressStart.variable}` to the `<body>` className.

### 5. Use the component

Place the component in the page where the user wants it. Common pattern for a landing page header:

```tsx
<div className="absolute top-0 right-0 z-0">
  <AsciiArt gifSrc="/ascii-source.gif" width={300} fontSize={4} />
</div>
```

## Tips for the user

- **`width`**: More columns = more detail but wider. 150-300 works for half-screen.
- **`fontSize`**: Smaller = denser. 3-5px is the sweet spot.
- **`brightnessCutoff`**: Lower = more aggressive background removal. Use 200-240 for white backgrounds, 180 for light grey.
- Works best with GIFs that have a white or transparent background.
- The ASCII characters are white (`text-white/90`) by default — designed for dark backgrounds.
- For colored ASCII, wrap characters in `<span>` with inline `style={{ color }}` using the original pixel RGB values.
