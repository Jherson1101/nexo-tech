"use client";

import { useEffect, useState } from "react";

type Preferences = {
  theme: "light" | "dark" | "contrast";
  font: "system" | "arial" | "verdana" | "tahoma" | "georgia";
  textSize: "normal" | "large";
};

const defaults: Preferences = { theme: "light", font: "system", textSize: "normal" };
const storageKey = "nexotech-accessibility";

function applyPreferences(preferences: Preferences) {
  const root = document.documentElement;
  root.dataset.theme = preferences.theme;
  root.dataset.font = preferences.font;
  root.dataset.textSize = preferences.textSize;
}

export function AccessibilitySettings() {
  const [preferences, setPreferences] = useState(defaults);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<Preferences>;
        const next = {
          theme: ["light", "dark", "contrast"].includes(parsed.theme ?? "") ? parsed.theme! : defaults.theme,
          font: ["system", "arial", "verdana", "tahoma", "georgia"].includes(parsed.font ?? "") ? parsed.font! : defaults.font,
          textSize: ["normal", "large"].includes(parsed.textSize ?? "") ? parsed.textSize! : defaults.textSize,
        } as Preferences;
        setPreferences(next);
        applyPreferences(next);
      } else {
        applyPreferences(defaults);
      }
    } catch {
      applyPreferences(defaults);
    }
  }, []);

  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    applyPreferences(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  }

  function reset() {
    setPreferences(defaults);
    applyPreferences(defaults);
    localStorage.removeItem(storageKey);
  }

  return (
    <details className="accessibility-widget">
      <summary aria-label="Abrir opciones de accesibilidad">Accesibilidad</summary>
      <section className="accessibility-panel" aria-label="Opciones de accesibilidad">
        <h2>Lectura y apariencia</h2>
        <label>Tema
          <select value={preferences.theme} onChange={(event) => update("theme", event.target.value as Preferences["theme"])}>
            <option value="light">Claro</option>
            <option value="dark">Oscuro</option>
            <option value="contrast">Alto contraste</option>
          </select>
        </label>
        <label>Tipografía
          <select value={preferences.font} onChange={(event) => update("font", event.target.value as Preferences["font"])}>
            <option value="system">Sistema</option>
            <option value="arial">Arial</option>
            <option value="verdana">Verdana</option>
            <option value="tahoma">Tahoma</option>
            <option value="georgia">Georgia (serif)</option>
          </select>
        </label>
        <label>Tamaño de interfaz
          <select value={preferences.textSize} onChange={(event) => update("textSize", event.target.value as Preferences["textSize"])}>
            <option value="normal">Normal</option>
            <option value="large">Grande (112 %)</option>
          </select>
        </label>
        <button className="accessibility-reset" type="button" onClick={reset}>Restablecer opciones</button>
      </section>
    </details>
  );
}
