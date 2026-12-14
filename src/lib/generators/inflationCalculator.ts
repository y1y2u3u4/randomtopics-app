// Pure browser-side US Inflation & Dollar Purchasing Power Calculator (Item #1499).
// Built-in US BLS CPI-U Annual Averages (1913–2026, Base 1982–84 = 100) + Custom Future Forecast Mode.
// Zero external APIs, zero AI cost.

export type InflationMode = "historical" | "forecast";

/**
 * US Consumer Price Index for All Urban Consumers (CPI-U), Annual Average (1982–84 = 100).
 * 1913–2024: Official U.S. Bureau of Labor Statistics (BLS) annual averages.
 * 2025–2026: BLS / projected annual average estimates (~2.6% / ~2.5% YoY).
 */
export const US_CPI_U_BY_YEAR: Record<number, number> = {
  1913: 9.9,
  1914: 10.0,
  1915: 10.1,
  1916: 10.9,
  1917: 12.8,
  1918: 15.1,
  1919: 17.3,
  1920: 20.0,
  1921: 17.9,
  1922: 16.8,
  1923: 17.1,
  1924: 17.1,
  1925: 17.5,
  1926: 17.7,
  1927: 17.4,
  1928: 17.1,
  1929: 17.1,
  1930: 16.7,
  1931: 15.2,
  1932: 13.7,
  1933: 13.0,
  1934: 13.4,
  1935: 13.7,
  1936: 13.9,
  1937: 14.4,
  1938: 14.1,
  1939: 13.9,
  1940: 14.0,
  1941: 14.7,
  1942: 16.3,
  1943: 17.3,
  1944: 17.6,
  1945: 18.0,
  1946: 19.5,
  1947: 22.3,
  1948: 24.1,
  1949: 23.8,
  1950: 24.1,
  1951: 26.0,
  1952: 26.5,
  1953: 26.7,
  1954: 26.9,
  1955: 26.8,
  1956: 27.2,
  1957: 28.1,
  1958: 28.9,
  1959: 29.1,
  1960: 29.6,
  1961: 29.9,
  1962: 30.2,
  1963: 30.6,
  1964: 31.0,
  1965: 31.5,
  1966: 32.4,
  1967: 33.4,
  1968: 34.8,
  1969: 36.7,
  1970: 38.8,
  1971: 40.5,
  1972: 41.8,
  1973: 44.4,
  1974: 49.3,
  1975: 53.8,
  1976: 56.9,
  1977: 60.6,
  1978: 65.2,
  1979: 72.6,
  1980: 82.4,
  1981: 90.9,
  1982: 96.5,
  1983: 99.6,
  1984: 103.9,
  1985: 107.6,
  1986: 109.6,
  1987: 113.6,
  1988: 118.3,
  1989: 124.0,
  1990: 130.7,
  1991: 136.2,
  1992: 140.3,
  1993: 144.5,
  1994: 148.2,
  1995: 152.4,
  1996: 156.9,
  1997: 160.5,
  1998: 163.0,
  1999: 166.6,
  2000: 172.2,
  2001: 177.1,
  2002: 179.9,
  2003: 184.0,
  2004: 188.9,
  2005: 195.3,
  2006: 201.6,
  2007: 207.342,
  2008: 215.303,
  2009: 214.537,
  2010: 218.056,
  2011: 224.939,
  2012: 229.594,
  2013: 232.957,
  2014: 236.736,
  2015: 237.017,
  2016: 240.007,
  2017: 245.12,
  2018: 251.107,
  2019: 255.657,
  2020: 258.811,
  2021: 270.97,
  2022: 292.655,
  2023: 304.702,
  2024: 313.689,
  2025: 321.845,
  2026: 329.891,
};

export const CPI_MIN_YEAR = 1913;
export const CPI_MAX_YEAR = 2026;

export interface InflationHistoricalInput {
  mode: "historical";
  amount: number;
  startYear: number;
  endYear: number;
}

export interface InflationForecastInput {
  mode: "forecast";
  amount: number;
  annualInflationPercent: number;
  years: number;
  baseYear?: number; // default 2026
}

export type InflationInput = InflationHistoricalInput | InflationForecastInput;

export interface InflationTimelinePoint {
  year: number;
  cpiIndex: number;
  equivalentCost: number; // dollars needed in `year` to match starting purchasing power
  purchasingPowerOfCash: number; // real value of nominal `amount` held uninvested
  cumulativeInflationPercent: number;
  yoyInflationPercent: number | null;
}

export interface InflationResult {
  valid: boolean;
  error?: string;
  mode: InflationMode;
  amount: number;
  startYear: number;
  endYear: number;
  yearSpan: number;
  startCpi: number;
  endCpi: number;
  equivalentAmount: number; // amount * (endCpi / startCpi) or amount * (1+r)^t
  purchasingPowerRemaining: number; // amount * (startCpi / endCpi) or amount / (1+r)^t
  cumulativeInflationPercent: number; // ((end/start) - 1) * 100
  purchasingPowerLossPercent: number; // (1 - start/end) * 100 (negative if deflation / backward)
  averageAnnualRatePercent: number;
  multiplier: number; // equivalentAmount / amount
  timeline: InflationTimelinePoint[];
}

export interface InflationPreset {
  id: string;
  label: string;
  badge: string;
  subtitle: string;
  input: InflationInput;
}

export const INFLATION_DISCLAIMER =
  "For informational estimates only — not financial, legal, or economic advice. Historical figures use US BLS CPI-U annual averages (1913–2024 official; 2025–2026 estimated).";

export const DEFAULT_INFLATION_INPUT: InflationHistoricalInput = {
  mode: "historical",
  amount: 100,
  startYear: 2000,
  endYear: 2026,
};

export const DEFAULT_FORECAST_INPUT: InflationForecastInput = {
  mode: "forecast",
  amount: 1000,
  annualInflationPercent: 3.0,
  years: 10,
  baseYear: 2026,
};

export const INFLATION_PRESETS: InflationPreset[] = [
  {
    id: "since-1970",
    label: "1970 → 2026",
    badge: "$100 · 56 yrs",
    subtitle: "Long-term US dollar purchasing power since 1970",
    input: { mode: "historical", amount: 100, startYear: 1970, endYear: 2026 },
  },
  {
    id: "since-2000",
    label: "2000 → 2026",
    badge: "$100 · 26 yrs",
    subtitle: "Turn-of-the-century dollars in today's prices",
    input: { mode: "historical", amount: 100, startYear: 2000, endYear: 2026 },
  },
  {
    id: "post-2020",
    label: "2020 → 2026",
    badge: "$1,000 · 6 yrs",
    subtitle: "Post-2020 US inflation surge impact on $1,000",
    input: { mode: "historical", amount: 1000, startYear: 2020, endYear: 2026 },
  },
  {
    id: "future-10yr-3pct",
    label: "10-Yr Forecast (3%)",
    badge: "$1,000 · Future",
    subtitle: "Custom future projection at 3.0% annual inflation",
    input: {
      mode: "forecast",
      amount: 1000,
      annualInflationPercent: 3.0,
      years: 10,
      baseYear: 2026,
    },
  },
];

export const FORECAST_RATE_CHIPS = [
  { label: "2.0% Fed Target", rate: 2.0 },
  { label: "3.0% US Avg", rate: 3.0 },
  { label: "4.5% Elevated", rate: 4.5 },
  { label: "6.0% High", rate: 6.0 },
] as const;

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatInflationUsd(amount: number, decimals = 2): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? "-" : "";
  return `${sign}$${Math.abs(safe).toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatSignedPercent(value: number, decimals = 1): string {
  const safe = Number.isFinite(value) ? value : 0;
  const sign = safe > 0 ? "+" : safe < 0 ? "-" : "";
  return `${sign}${Math.abs(safe).toFixed(decimals)}%`;
}

function invalidInflationResult(
  mode: InflationMode,
  amount: number,
  startYear: number,
  endYear: number,
  error: string,
): InflationResult {
  return {
    valid: false,
    error,
    mode,
    amount,
    startYear,
    endYear,
    yearSpan: 0,
    startCpi: 0,
    endCpi: 0,
    equivalentAmount: 0,
    purchasingPowerRemaining: 0,
    cumulativeInflationPercent: 0,
    purchasingPowerLossPercent: 0,
    averageAnnualRatePercent: 0,
    multiplier: 1,
    timeline: [],
  };
}

export function calculateInflation(input: InflationInput): InflationResult {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return invalidInflationResult(
      input.mode,
      input.amount,
      input.mode === "historical" ? input.startYear : input.baseYear ?? CPI_MAX_YEAR,
      input.mode === "historical" ? input.endYear : (input.baseYear ?? CPI_MAX_YEAR) + 10,
      "Enter a dollar amount greater than $0.",
    );
  }

  if (input.mode === "historical") {
    const startYear = Math.round(input.startYear);
    const endYear = Math.round(input.endYear);
    const startCpi = US_CPI_U_BY_YEAR[startYear];
    const endCpi = US_CPI_U_BY_YEAR[endYear];

    if (startCpi === undefined || endCpi === undefined) {
      return invalidInflationResult(
        "historical",
        input.amount,
        startYear,
        endYear,
        `Select years between ${CPI_MIN_YEAR} and ${CPI_MAX_YEAR}.`,
      );
    }

    const multiplier = endCpi / startCpi;
    const equivalentAmount = round2(input.amount * multiplier);
    const purchasingPowerRemaining = round2(input.amount * (startCpi / endCpi));
    const cumulativeInflationPercent = round2((multiplier - 1) * 100);
    const purchasingPowerLossPercent = round2((1 - startCpi / endCpi) * 100);
    const yearSpan = Math.abs(endYear - startYear);

    const averageAnnualRatePercent =
      yearSpan === 0
        ? 0
        : round2((Math.pow(multiplier, 1 / yearSpan) - 1) * 100);

    const step = startYear <= endYear ? 1 : -1;
    const timeline: InflationTimelinePoint[] = [];
    for (
      let y = startYear;
      step > 0 ? y <= endYear : y >= endYear;
      y += step
    ) {
      const cpi = US_CPI_U_BY_YEAR[y];
      const prevCpi = US_CPI_U_BY_YEAR[y - 1];
      const m = cpi / startCpi;
      timeline.push({
        year: y,
        cpiIndex: cpi,
        equivalentCost: round2(input.amount * m),
        purchasingPowerOfCash: round2(input.amount / m),
        cumulativeInflationPercent: round2((m - 1) * 100),
        yoyInflationPercent:
          prevCpi !== undefined ? round2(((cpi - prevCpi) / prevCpi) * 100) : null,
      });
    }

    return {
      valid: true,
      mode: "historical",
      amount: round2(input.amount),
      startYear,
      endYear,
      yearSpan,
      startCpi,
      endCpi,
      equivalentAmount,
      purchasingPowerRemaining,
      cumulativeInflationPercent,
      purchasingPowerLossPercent,
      averageAnnualRatePercent,
      multiplier: round2(multiplier * 100) / 100,
      timeline,
    };
  }

  // Forecast mode
  const baseYear = Math.round(input.baseYear ?? CPI_MAX_YEAR);
  const years = Math.round(input.years);
  const rate = input.annualInflationPercent;

  if (!Number.isFinite(years) || years < 1 || years > 50) {
    return invalidInflationResult(
      "forecast",
      input.amount,
      baseYear,
      baseYear + Math.max(1, years || 10),
      "Forecast horizon must be between 1 and 50 years.",
    );
  }
  if (!Number.isFinite(rate) || rate < -10 || rate > 30) {
    return invalidInflationResult(
      "forecast",
      input.amount,
      baseYear,
      baseYear + years,
      "Annual inflation rate must be between -10% and 30%.",
    );
  }

  const startCpi = US_CPI_U_BY_YEAR[CPI_MAX_YEAR];
  const r = rate / 100;
  const multiplier = Math.pow(1 + r, years);
  const endCpi = round2(startCpi * multiplier);
  const equivalentAmount = round2(input.amount * multiplier);
  const purchasingPowerRemaining = round2(input.amount / multiplier);
  const cumulativeInflationPercent = round2((multiplier - 1) * 100);
  const purchasingPowerLossPercent = round2((1 - 1 / multiplier) * 100);

  const timeline: InflationTimelinePoint[] = [];
  for (let i = 0; i <= years; i++) {
    const factor = Math.pow(1 + r, i);
    timeline.push({
      year: baseYear + i,
      cpiIndex: round2(startCpi * factor),
      equivalentCost: round2(input.amount * factor),
      purchasingPowerOfCash: round2(input.amount / factor),
      cumulativeInflationPercent: round2((factor - 1) * 100),
      yoyInflationPercent: i === 0 ? null : round2(rate),
    });
  }

  return {
    valid: true,
    mode: "forecast",
    amount: round2(input.amount),
    startYear: baseYear,
    endYear: baseYear + years,
    yearSpan: years,
    startCpi,
    endCpi,
    equivalentAmount,
    purchasingPowerRemaining,
    cumulativeInflationPercent,
    purchasingPowerLossPercent,
    averageAnnualRatePercent: round2(rate),
    multiplier: round2(multiplier * 100) / 100,
    timeline,
  };
}

export function formatInflationSummary(result: InflationResult): string {
  if (!result.valid) {
    return "US Inflation Calculator — enter valid inputs to generate a summary.";
  }
  const modeLabel =
    result.mode === "historical"
      ? `Historical US CPI-U (${result.startYear} → ${result.endYear})`
      : `Future Forecast (${result.startYear} → ${result.endYear} @ ${result.averageAnnualRatePercent.toFixed(2)}%/yr)`;

  return [
    "US Inflation & Purchasing Power Summary",
    `Mode: ${modeLabel}`,
    `Starting Amount: ${formatInflationUsd(result.amount)} in ${result.startYear}`,
    `Equivalent Purchasing Power in ${result.endYear}: ${formatInflationUsd(result.equivalentAmount)}`,
    `Cumulative Inflation: ${formatSignedPercent(result.cumulativeInflationPercent, 2)} (Avg. ${result.averageAnnualRatePercent.toFixed(2)}%/yr)`,
    `Purchasing Power Erosion: ${result.purchasingPowerLossPercent.toFixed(1)}% (${formatInflationUsd(result.amount)} cash buys ${formatInflationUsd(result.purchasingPowerRemaining)} in ${result.startYear} dollars)`,
    INFLATION_DISCLAIMER,
    "https://randomtopics.app/inflation-calculator",
  ].join("\n");
}

export interface InflationReferenceRow {
  startYear: number;
  cpiStart: string;
  equivalent100In2026: string;
  cumulativeInflation: string;
  purchasingPowerLost: string;
  avgAnnualRate: string;
}

export const INFLATION_DECADE_REFERENCE_TABLE: InflationReferenceRow[] = [
  1920, 1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020,
].map((year) => {
  const r = calculateInflation({
    mode: "historical",
    amount: 100,
    startYear: year,
    endYear: CPI_MAX_YEAR,
  });
  return {
    startYear: year,
    cpiStart: r.startCpi.toFixed(1),
    equivalent100In2026: formatInflationUsd(r.equivalentAmount),
    cumulativeInflation: formatSignedPercent(r.cumulativeInflationPercent, 1),
    purchasingPowerLost: `${r.purchasingPowerLossPercent.toFixed(1)}%`,
    avgAnnualRate: `${r.averageAnnualRatePercent.toFixed(2)}%/yr`,
  };
});
