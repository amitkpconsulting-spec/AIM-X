export type UIThemeType = 'astrovista';
export type ThemeMode = 'light' | 'dark';
export type ChartStyleType = 'classic' | 'minimal' | 'neon';
export type RadarLabelsType = 'on' | 'off';

export interface ThemeConfig {
  theme: UIThemeType;
  mode: ThemeMode;
  chartStyle: ChartStyleType;
  radarLabels: RadarLabelsType;
}

export interface ChartStyleSpec {
  id: ChartStyleType;
  label: string;
  gridDash: number[];
  gridAlpha: number;
  lineWidth: number;
  dotRadius: number;
  barRadius: number;
  gradient: boolean;
  glow: number;
}

export const CHART_STYLES: Record<ChartStyleType, ChartStyleSpec> = {
  classic: {
    id: 'classic',
    label: 'Chart: Standard',
    gridDash: [4, 4],
    gridAlpha: 0.8,
    lineWidth: 2,
    dotRadius: 3,
    barRadius: 3,
    gradient: true,
    glow: 0,
  },
  minimal: {
    id: 'minimal',
    label: 'Chart: Minimal',
    gridDash: [],
    gridAlpha: 0.3,
    lineWidth: 1.4,
    dotRadius: 2.5,
    barRadius: 2,
    gradient: false,
    glow: 0,
  },
  neon: {
    id: 'neon',
    label: 'Chart: Highlight',
    gridDash: [2, 6],
    gridAlpha: 1.0,
    lineWidth: 2.5,
    dotRadius: 4,
    barRadius: 4,
    gradient: true,
    glow: 6,
  }
};

export const THEME_OPTIONS: { id: UIThemeType; label: string; tag: string }[] = [
  { id: 'astrovista', label: 'AstroVista (tweakcn cmlk6zefr000004lbe9jygsqc)', tag: 'ASTROVISTA' }
];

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
