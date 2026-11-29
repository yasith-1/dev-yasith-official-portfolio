"use client";

import { useEffect, useRef, useState } from "react";
import { IoColorPaletteOutline, IoClose } from "react-icons/io5";
import { RxReset } from "react-icons/rx";
import { applyAccent, resetAccent, ACCENT_PRESETS, DEFAULT_ACCENT } from "@/lib/accent";

const STORAGE_KEY = "accentHex";

export const ThemeSwitcher = () => {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>(DEFAULT_ACCENT);
  const rootRef = useRef<HTMLDivElement>(null);

  // Restore a saved accent on load.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        applyAccent(saved);
        setCurrent(saved);
      }
    } catch {
      /* localStorage may be unavailable */
    }
  }, []);

  // Close the dropdown when clicking outside.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const pick = (hex: string) => {
    applyAccent(hex);
    setCurrent(hex);
    try {
      localStorage.setItem(STORAGE_KEY, hex);
    } catch {
      /* ignore */
    }
  };

  const reset = () => {
    resetAccent();
    setCurrent(DEFAULT_ACCENT);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Change accent color"
        className="p-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-purple-500/50 transition-all duration-300 group"
      >
        <IoColorPaletteOutline className="h-4 w-4 text-gray-300 group-hover:text-white group-hover:rotate-12 transition-all" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-3 w-[264px] bg-[#030014]/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl shadow-purple-500/10 z-[110] animate-[fadeIn_0.2s_ease-out]">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] font-black text-white uppercase tracking-[0.2em]">
              Accent Color
            </span>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="text-gray-400 hover:text-white transition-colors"
            >
              <IoClose className="w-4 h-4" />
            </button>
          </div>

          {/* Preset swatches */}
          <div className="grid grid-cols-6 gap-2.5 mb-4">
            {ACCENT_PRESETS.map((p) => (
              <button
                key={p.hex}
                onClick={() => pick(p.hex)}
                title={p.name}
                aria-label={p.name}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                  current.toLowerCase() === p.hex.toLowerCase()
                    ? "border-white scale-110"
                    : "border-white/20"
                }`}
                style={{ backgroundColor: p.hex }}
              />
            ))}
          </div>

          {/* Custom + reset */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10">
            <label className="flex items-center gap-2 text-xs font-semibold text-gray-300 cursor-pointer">
              <input
                type="color"
                value={current}
                onChange={(e) => pick(e.target.value)}
                className="w-8 h-8 rounded-lg bg-transparent border border-white/20 cursor-pointer p-0.5"
                aria-label="Custom color"
              />
              Custom
            </label>
            <button
              onClick={reset}
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
            >
              <RxReset className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
