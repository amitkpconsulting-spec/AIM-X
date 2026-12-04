# Implementation Plan: Introduce AstroVista Dark Theme

## Metadata
- **Plan ID:** `introduce-dark-theme`
- **Status:** Ready for Execution
- **Audited Surface:** Application Shell & Theme System (`App.tsx`, `src/services/themeService.ts`, `index.css`, `src/components/SkoteTopbar.tsx`)
- **Governing Design System:** AstroVista OKLCH Token System (`index.css:10-121`, source: `https://tweakcn.com/r/themes/cmlk6zefr000004lbe9jygsqc`) + Skote Enterprise Admin Shell

---

## 1. Context & Problem Statement

The stylesheet (`index.css:73-121`) already defines the complete **AstroVista Dark Mode** specification under `.dark, [data-mode="dark"]`, mapping all core semantic tokens (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--chart-1..5`, `--sidebar-*`) and unified component aliases (`--bg`, `--surface`, `--panel`, `--surface-card`, `--ink`, `--ink-muted`, `--ink-faint`). Furthermore, `App.tsx:53` initializes `ThemeService.applyToDOM()` on mount, and the analytical visualizers (`RadarSpiderChart.tsx:58`, `RiskMatrixChart.tsx:108`, `RoadmapTimelineChart.tsx:83`, `HeatmapCoverageChart.tsx:53`) already subscribe to `ThemeService.subscribe(...)`.

However, Dark Mode is currently unreachable at runtime because:
1. `src/services/themeService.ts:2` restricts `export type ThemeMode = 'light'`.
2. `ThemeService.getConfig()` (`src/services/themeService.ts:68-75`) hardcodes `mode: 'light'`, `ThemeService.toggleMode()` (`src/services/themeService.ts:85-87`) is a no-op returning `'light'`, and `ThemeService.applyToDOM()` (`src/services/themeService.ts:97-108`) unconditionally sets `data-mode="light"` and removes `.dark` from `document.documentElement`.
3. `src/components/SkoteTopbar.tsx:142-235` provides no interactive control in the topbar utility cluster to toggle between Light and Dark modes.
4. `src/components/SkoteTopbar.tsx:205-210` uses hardcoded light-only Tailwind utilities (`bg-rose-50 border border-rose-200/50`, `text-rose-800`, `text-rose-700`) inside the `bg-[var(--card)]` notification popover instead of the AstroVista `--destructive`, `--foreground`, and `--muted-foreground` tokens.

---

## 2. Governing Tokens & Exemplars

### Existing CSS Contract (`index.css:73-121`)
Do **not** invent new colors or modify `index.css` token values. Reuse the existing `.dark, [data-mode="dark"]` block in `index.css:74-121`:
- `--background`: `oklch(0.2178 0 0)`
- `--foreground`: `oklch(0.9219 0 0)`
- `--card`: `oklch(0.2435 0 0)`
- `--card-foreground`: `oklch(0.9219 0 0)`
- `--primary`: `oklch(0.6420 0.1691 38.5815)`
- `--secondary`: `oklch(0.3743 0.0726 258.5213)`
- `--muted`: `oklch(0.2850 0 0)`
- `--muted-foreground`: `oklch(0.5999 0 0)`
- `--accent`: `oklch(0.3380 0.0589 267.5867)`
- `--destructive`: `oklch(0.6368 0.2078 25.3313)`
- `--border`: `oklch(0.3290 0 0)`
- `--input`: `oklch(0.3092 0 0)`

### Existing Component Exemplars
- **Topbar Icon Action Button Exemplar (`src/components/SkoteTopbar.tsx:228-234`):**
  ```tsx
  <button
    onClick={...}
    className="w-9 h-9 rounded-full hover:bg-[var(--background)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--primary)] transition text-sm"
  >
  ```
- **Destructive / Alert Surface Exemplar (`src/components/AssessmentView.tsx:834` & `src/components/SkoteSidebar.tsx:185`):**
  Uses `bg-[var(--destructive)]/10 border border-[var(--destructive)]/30` with `text-[var(--destructive)]`, `text-[var(--foreground)]`, and `text-[var(--muted-foreground)]`.

---

## 3. Required Code Changes

### Step 1: Enable `'light' | 'dark'` Mode State & DOM Synchronization in `src/services/themeService.ts`

1. Update `ThemeMode` at `src/services/themeService.ts:2`:
   ```ts
   export type ThemeMode = 'light' | 'dark';
   ```
2. Add internal state & `localStorage` persistence (`'aismm_theme_mode'`) inside `ThemeService` (`src/services/themeService.ts:65-116`), defaulting to `'dark'` when requested or reading the persisted `'light' | 'dark'` value:
   ```ts
   export class ThemeService {
     private static readonly STORAGE_KEY = 'aismm_theme_mode';
     private static currentMode: ThemeMode = ThemeService.loadInitialMode();
     private static currentChartStyle: ChartStyleType = 'classic';
     private static currentRadarLabels: RadarLabelsType = 'on';
     private static listeners: Array<(config: ThemeConfig) => void> = [];

     private static loadInitialMode(): ThemeMode {
       if (typeof window !== 'undefined') {
         const saved = window.localStorage.getItem(ThemeService.STORAGE_KEY);
         if (saved === 'dark' || saved === 'light') {
           return saved;
         }
       }
       return 'dark';
     }

     public static getConfig(): ThemeConfig {
       return {
         theme: 'astrovista',
         mode: this.currentMode,
         chartStyle: this.currentChartStyle,
         radarLabels: this.currentRadarLabels
       };
     }

     public static setTheme(_theme: UIThemeType): void {
       this.applyToDOM();
     }

     public static setMode(mode: ThemeMode): void {
       this.currentMode = mode;
       if (typeof window !== 'undefined') {
         window.localStorage.setItem(ThemeService.STORAGE_KEY, mode);
       }
       this.applyToDOM();
     }

     public static toggleMode(): ThemeMode {
       const nextMode: ThemeMode = this.currentMode === 'dark' ? 'light' : 'dark';
       this.setMode(nextMode);
       return nextMode;
     }

     public static setChartStyle(style: ChartStyleType): void {
       this.currentChartStyle = style;
       this.applyToDOM();
     }

     public static toggleRadarLabels(): RadarLabelsType {
       this.currentRadarLabels = this.currentRadarLabels === 'on' ? 'off' : 'on';
       this.applyToDOM();
       return this.currentRadarLabels;
     }

     public static applyToDOM(): ThemeConfig {
       const config = this.getConfig();
       if (typeof document !== 'undefined') {
         const root = document.documentElement;
         root.setAttribute('data-theme', 'astrovista');
         root.setAttribute('data-mode', config.mode);
         if (config.mode === 'dark') {
           root.classList.add('dark');
           root.classList.remove('light');
         } else {
           root.classList.add('light');
           root.classList.remove('dark');
         }
       }
       this.listeners.forEach(fn => fn(config));
       return config;
     }

     public static subscribe(fn: (config: ThemeConfig) => void): () => void {
       this.listeners.push(fn);
       return () => {
         this.listeners = this.listeners.filter(l => l !== fn);
       };
     }
   }
   ```

### Step 2: Add Theme Mode Toggle Control & Fix Hardcoded Light Alert Surface in `src/components/SkoteTopbar.tsx`

1. Import `ThemeService` and `ThemeMode` in `src/components/SkoteTopbar.tsx:1-4`:
   ```tsx
   import { ThemeService, ThemeMode } from '../services/themeService';
   ```
2. Track `themeMode` state via `ThemeService.getConfig().mode` and `ThemeService.subscribe` inside `SkoteTopbar` (`src/components/SkoteTopbar.tsx:34-57`):
   ```tsx
   const [themeMode, setThemeMode] = useState<ThemeMode>(() => ThemeService.getConfig().mode);

   useEffect(() => {
     return ThemeService.subscribe(cfg => setThemeMode(cfg.mode));
   }, []);
   ```
3. Replace the hardcoded light-only alert card classes in the notification popover (`src/components/SkoteTopbar.tsx:205-211`) with semantic AstroVista tokens:
   ```tsx
   {criticalGapsCount > 0 ? (
     <div className="p-2 rounded bg-[var(--destructive)]/10 border border-[var(--destructive)]/30 flex items-start gap-2">
       <span className="text-[var(--destructive)] font-bold text-sm">⚠️</span>
       <div>
         <div className="font-bold text-[var(--foreground)]">{criticalGapsCount} Critical Gaps Pending</div>
         <div className="text-[10px] text-[var(--muted-foreground)] mt-0.5">Application Security and Model weights require immediate remediation before stage-gate pass.</div>
       </div>
     </div>
   ) : (
   ```
4. Add the Dark/Light mode toggle button next to the Fullscreen button (`src/components/SkoteTopbar.tsx:227-235`) using the existing topbar icon button exemplar:
   ```tsx
   {/* Theme Mode Toggle Button (AstroVista Dark / Light) */}
   <button
     type="button"
     onClick={() => ThemeService.toggleMode()}
     className="w-9 h-9 rounded-full hover:bg-[var(--background)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-[var(--primary)] transition text-sm cursor-pointer"
     title={themeMode === 'dark' ? 'Switch to AstroVista Light Mode' : 'Switch to AstroVista Dark Mode'}
     id="skote-theme-mode-toggle"
   >
     {themeMode === 'dark' ? '☀️' : '🌙'}
   </button>
   ```

---

## 4. Verification Checklist for Executor

1. Verify `document.documentElement` receives `class="dark"` and `data-mode="dark"` when dark mode is active, activating `.dark, [data-mode="dark"]` in `index.css:74-121`.
2. Verify clicking `#skote-theme-mode-toggle` in `SkoteTopbar` toggles between AstroVista Dark (`--background: oklch(0.2178 0 0)`, `--card: oklch(0.2435 0 0)`) and AstroVista Light (`--background: oklch(0.9383 0.0042 236.4993)`, `--card: oklch(1.0000 0 0)`), and persists across reloads in `localStorage` (`aismm_theme_mode`).
3. Verify the notification dropdown critical gap callout in `SkoteTopbar.tsx` remains legible in both Dark and Light modes via `bg-[var(--destructive)]/10`, `text-[var(--foreground)]`, and `text-[var(--muted-foreground)]`.
4. Run `tsc --noEmit` and `npm run build` to confirm zero TypeScript or bundling errors.
