"use client";

import { useCallback, useEffect, useState } from "react";
import { STORAGE_KEYS } from "../shared/storageKeys.js";

const THEMES = new Set(["light", "dark"]);
const ANIMATION_CLASS = "tb-theme-animating";
const ANIMATION_MS = 320;

function readStoredTheme() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.THEME);
    if (THEMES.has(stored)) return stored;
  } catch {
    // Storage can be blocked (private mode, strict settings): fall through.
  }
  return "light";
}

function applyThemeToDocument(theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute("content", theme);

  // The pre-paint bootstrap may have adopted a dark sheet; React owns it now.
  try {
    const bootSheet = window.__tbBootDarkSheet;
    if (bootSheet && "adoptedStyleSheets" in document) {
      document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
        (sheet) => sheet !== bootSheet
      );
      window.__tbBootDarkSheet = null;
    }
  } catch {
    // Older browsers without adoptedStyleSheets: nothing to clean up.
  }
}

/**
 * Light/dark theme state, persisted to localStorage and synced across tabs.
 * SSR and the first client render both use "light" so hydration matches;
 * the stored value is applied on the next animation frame.
 */
export function useTheme() {
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      const resolved = readStoredTheme();
      setTheme(resolved);
      applyThemeToDocument(resolved);
    });

    function handleStorage(event) {
      if (event.key !== STORAGE_KEYS.THEME) return;
      const resolved = event.newValue === "dark" ? "dark" : "light";
      setTheme(resolved);
      applyThemeToDocument(resolved);
    }

    window.addEventListener("storage", handleStorage);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Side effects stay outside the state updater so React may re-run it safely.
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add(ANIMATION_CLASS);
    window.setTimeout(() => root.classList.remove(ANIMATION_CLASS), ANIMATION_MS);
    try {
      window.localStorage.setItem(STORAGE_KEYS.THEME, next);
    } catch {
      // Theme still applies for this session even if it cannot persist.
    }
    applyThemeToDocument(next);
    setTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
