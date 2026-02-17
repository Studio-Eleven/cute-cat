"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { parseGIF, decompressFrames } from "gifuct-js";

const ASCII_CHARS =
  " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";

interface AsciiHeaderProps {
  gifSrc: string;
  width?: number;
  fontSize?: number;
  brightnessCutoff?: number;
}

export default function AsciiHeader({
  gifSrc,
  width = 80,
  fontSize = 6,
  brightnessCutoff = 240,
}: AsciiHeaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement>(null);
  const [asciiFrames, setAsciiFrames] = useState<string[]>([]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const animationRef = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);

  const pixelToAscii = useCallback((brightness: number): string => {
    const index = Math.floor(
      (brightness / 255) * (ASCII_CHARS.length - 1)
    );
    return ASCII_CHARS[index];
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const tempCanvas = tempCanvasRef.current;
    if (!canvas || !tempCanvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx || !tempCtx) return;

    const loadGifFrames = async () => {
      try {
        const response = await fetch(gifSrc);
        const buffer = await response.arrayBuffer();
        const gif = parseGIF(buffer);
        const frames = decompressFrames(gif, true);

        if (frames.length === 0) return;

        const gifWidth = frames[0].dims.width;
        const gifHeight = frames[0].dims.height;
        const aspectRatio = gifHeight / gifWidth;
        const asciiWidth = width;
        const asciiHeight = Math.floor(asciiWidth * aspectRatio * 0.45);

        tempCanvas.width = gifWidth;
        tempCanvas.height = gifHeight;
        canvas.width = asciiWidth;
        canvas.height = asciiHeight;

        const asciiResults: string[] = [];

        for (let i = 0; i < frames.length; i++) {
          const frame = frames[i];
          const { dims, patch } = frame;

          if (frame.disposalType === 2) {
            tempCtx.clearRect(0, 0, gifWidth, gifHeight);
          }

          const imageData = new ImageData(
            new Uint8ClampedArray(patch),
            dims.width,
            dims.height
          );

          const patchCanvas = document.createElement("canvas");
          patchCanvas.width = dims.width;
          patchCanvas.height = dims.height;
          patchCanvas.getContext("2d")!.putImageData(imageData, 0, 0);
          tempCtx.drawImage(patchCanvas, dims.left ?? 0, dims.top ?? 0);

          ctx.clearRect(0, 0, asciiWidth, asciiHeight);
          ctx.drawImage(
            tempCanvas, 0, 0, gifWidth, gifHeight,
            0, 0, asciiWidth, asciiHeight
          );

          const scaledData = ctx.getImageData(0, 0, asciiWidth, asciiHeight);
          const pixels = scaledData.data;
          let ascii = "";

          for (let y = 0; y < asciiHeight; y++) {
            for (let x = 0; x < asciiWidth; x++) {
              const offset = (y * asciiWidth + x) * 4;
              const r = pixels[offset];
              const g = pixels[offset + 1];
              const b = pixels[offset + 2];
              const a = pixels[offset + 3];
              const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

              // Transparent or very bright (white background) → space
              if (a < 128 || brightness > brightnessCutoff) {
                ascii += " ";
              } else {
                ascii += pixelToAscii(brightness);
              }
            }
            ascii += "\n";
          }
          asciiResults.push(ascii);
        }

        setAsciiFrames(asciiResults);
        setIsLoaded(true);
      } catch (error) {
        console.error("Failed to load GIF:", error);
      }
    };

    loadGifFrames();
  }, [gifSrc, width, brightnessCutoff, pixelToAscii]);

  useEffect(() => {
    if (!isLoaded || asciiFrames.length <= 1) return;

    const fps = 12;
    const frameInterval = 1000 / fps;

    const animate = (timestamp: number) => {
      if (timestamp - lastFrameTimeRef.current >= frameInterval) {
        setCurrentFrame((prev) => (prev + 1) % asciiFrames.length);
        lastFrameTimeRef.current = timestamp;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isLoaded, asciiFrames.length]);

  return (
    <div className="relative inline-block">
      <canvas ref={canvasRef} style={{ display: "none" }} />
      <canvas ref={tempCanvasRef} style={{ display: "none" }} />

      {/* Glow layer */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none"
        style={{ filter: "blur(3px)", opacity: 0.15 }}
      >
        <pre
          className="text-white whitespace-pre m-0"
          style={{
            fontFamily: "var(--font-press-start), monospace",
            fontSize: `${fontSize}px`,
            lineHeight: `${fontSize + 1}px`,
          }}
        >
          {asciiFrames[currentFrame] || ""}
        </pre>
      </div>

      {/* Main ASCII */}
      <pre
        className="text-white/90 whitespace-pre m-0 relative z-10"
        style={{
          fontFamily: "var(--font-press-start), monospace",
          fontSize: `${fontSize}px`,
          lineHeight: `${fontSize + 1}px`,
          textShadow: "0 0 4px rgba(255,255,255,0.08)",
        }}
      >
        {asciiFrames[currentFrame] || ""}
      </pre>

      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-500 font-mono text-xs tracking-widest uppercase">
            <div className="w-4 h-4 border border-zinc-600 border-t-zinc-300 rounded-full animate-spin" />
            <span>Loading...</span>
          </div>
        </div>
      )}
    </div>
  );
}
