"use client";

import { useState, useEffect } from "react";
import AsciiHeader from "./components/AsciiHeader";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5 transition-all duration-700 ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4"
        }`}
      >
        <div className="mx-auto max-w-7xl px-8 py-4 flex items-center justify-between">
          <span className="font-mono text-white text-sm font-semibold tracking-wider">
            STUDIO ELEVEN
          </span>
          <div className="hidden md:flex items-center gap-8 font-mono text-xs text-zinc-500 tracking-wide uppercase">
            <a href="#" className="hover:text-white transition-colors duration-300">
              Work
            </a>
            <a href="#" className="hover:text-white transition-colors duration-300">
              About
            </a>
            <a href="#" className="hover:text-white transition-colors duration-300">
              Contact
            </a>
            <a
              href="https://github.com/Studio-Eleven/cute-cat"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors duration-300"
            >
              GitHub
            </a>
          </div>
          <a
            href="#"
            className="font-mono text-xs tracking-wide text-white bg-white/10 px-5 py-2 rounded-full hover:bg-white/20 transition-all duration-300"
          >
            Get in touch
          </a>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative min-h-screen overflow-hidden">
        {/* ASCII Cat - pinned top right, large */}
        <div
          className={`absolute top-0 right-0 z-0 transition-all duration-1000 delay-500 ${
            mounted ? "opacity-100 translate-x-0" : "opacity-0 translate-x-12"
          }`}
        >
          <AsciiHeader gifSrc="/cat.gif" width={300} fontSize={4} brightnessCutoff={235} />
        </div>

        {/* Text Content - left side, vertically centered */}
        <div className="relative z-10 mx-auto max-w-7xl w-full px-8 min-h-screen flex items-center">
          <div
            className={`max-w-lg transition-all duration-1000 delay-200 ${
              mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <div className="mb-8">
              <span className="font-mono text-[11px] tracking-[0.25em] text-zinc-500 uppercase">
                Creative Development
              </span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-8">
              We craft
              <br />
              digital
              <br />
              <span className="text-zinc-500">experiences</span>
            </h1>

            <p className="max-w-sm text-zinc-500 text-base leading-relaxed mb-12">
              Blending art and technology to create immersive digital products that push boundaries.
            </p>

            <div className="flex items-center gap-6">
              <a
                href="https://studioeleven.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 font-mono text-sm text-white"
              >
                <span className="flex items-center justify-center w-12 h-12 rounded-full border border-white/20 group-hover:bg-white group-hover:text-black transition-all duration-300">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="translate-x-[1px]">
                    <path d="M1 7h12M8 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                <span className="tracking-wide">View projects</span>
              </a>
            </div>
          </div>
        </div>

        {/* Features strip - pinned at bottom of hero */}
        <div className="absolute bottom-6 left-8 right-0 z-10 border-t border-white/5">
          <div className="mx-auto max-w-7xl px-0">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/5">
              {[
                { num: "01", label: "Real-time rendering", desc: "ASCII conversion at native framerate" },
                { num: "02", label: "Frame extraction", desc: "Full animated GIF decoding support" },
                { num: "03", label: "Pixel precision", desc: "70-character luminance mapping" },
              ].map((item) => (
                <div key={item.num} className="py-6 md:px-8 first:md:pl-0 last:md:pr-0">
                  <span className="font-mono text-[11px] text-zinc-600 tracking-wider">
                    {item.num}
                  </span>
                  <h3 className="text-white text-sm font-medium mt-2 mb-1">
                    {item.label}
                  </h3>
                  <p className="text-zinc-600 text-xs leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}
