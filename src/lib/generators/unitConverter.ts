// Pure browser-side All-in-One Unit Converter engine (zero external deps, zero AI).
// Supports 6 categories (Length, Weight, Temperature, Volume, Area, Speed) with exact
// international / US customary conversion factors and exact nonlinear temperature formulas.

export type UnitCategoryId =
  | "length"
  | "weight"
  | "temperature"
  | "volume"
  | "area"
  | "speed";

export type UnitSystem = "metric" | "imperial" | "si";

export interface UnitDef {
  id: string;
  symbol: string;
  name: string;
  pluralName: string;
  system: UnitSystem;
  /** Factor to multiply by to convert 1 of this unit into the category's base unit. Omitted for nonlinear temperature. */
  toBaseFactor?: number;
}

export interface UnitCategoryDef {
  id: UnitCategoryId;
  label: string;
  emoji: string;
  description: string;
  defaultFrom: string;
  defaultTo: string;
  defaultValue: string;
  units: UnitDef[];
}

export interface QuickConversionChip {
  id: string;
  label: string;
  categoryId: UnitCategoryId;
  fromUnitId: string;
  toUnitId: string;
  sampleValue: string;
}

export interface TemperatureLandmark {
  label: string;
  valueF: string;
  note: string;
}

export interface AllUnitConversionItem {
  unit: UnitDef;
  value: number;
  formatted: string;
  isSource: boolean;
  isTarget: boolean;
}

export interface ConversionFormulaInfo {
  baseFormula: string;
  inverseFormula: string | null;
  workedFormula: string | null;
}

export interface UnitReferenceRow {
  category: string;
  fromLabel: string;
  toLabel: string;
  exactRelation: string;
  everydayExample: string;
}

// Exact US Customary Liquid Gallon = 231 cubic inches = 3.785411784 liters.
const US_GALLON_IN_LITERS = 3.785411784;

export const UNIT_CATEGORIES: UnitCategoryDef[] = [
  {
    id: "length",
    label: "Length",
    emoji: "📏",
    description: "Metric & US/Imperial distances from millimeters to miles",
    defaultFrom: "cm",
    defaultTo: "in",
    defaultValue: "100",
    units: [
      { id: "mm", symbol: "mm", name: "Millimeter", pluralName: "Millimeters", system: "metric", toBaseFactor: 0.001 },
      { id: "cm", symbol: "cm", name: "Centimeter", pluralName: "Centimeters", system: "metric", toBaseFactor: 0.01 },
      { id: "m", symbol: "m", name: "Meter", pluralName: "Meters", system: "metric", toBaseFactor: 1 },
      { id: "km", symbol: "km", name: "Kilometer", pluralName: "Kilometers", system: "metric", toBaseFactor: 1000 },
      { id: "in", symbol: "in", name: "Inch", pluralName: "Inches", system: "imperial", toBaseFactor: 0.0254 },
      { id: "ft", symbol: "ft", name: "Foot", pluralName: "Feet", system: "imperial", toBaseFactor: 0.3048 },
      { id: "yd", symbol: "yd", name: "Yard", pluralName: "Yards", system: "imperial", toBaseFactor: 0.9144 },
      { id: "mi", symbol: "mi", name: "Mile", pluralName: "Miles", system: "imperial", toBaseFactor: 1609.344 },
    ],
  },
  {
    id: "weight",
    label: "Weight",
    emoji: "⚖️",
    description: "Mass & body weight across grams, kilograms, ounces, pounds & stone",
    defaultFrom: "lb",
    defaultTo: "kg",
    defaultValue: "150",
    units: [
      { id: "mg", symbol: "mg", name: "Milligram", pluralName: "Milligrams", system: "metric", toBaseFactor: 0.000001 },
      { id: "g", symbol: "g", name: "Gram", pluralName: "Grams", system: "metric", toBaseFactor: 0.001 },
      { id: "kg", symbol: "kg", name: "Kilogram", pluralName: "Kilograms", system: "metric", toBaseFactor: 1 },
      { id: "oz", symbol: "oz", name: "Ounce", pluralName: "Ounces", system: "imperial", toBaseFactor: 0.45359237 / 16 },
      { id: "lb", symbol: "lb", name: "Pound", pluralName: "Pounds", system: "imperial", toBaseFactor: 0.45359237 },
      { id: "stone", symbol: "st", name: "Stone", pluralName: "Stone", system: "imperial", toBaseFactor: 0.45359237 * 14 },
    ],
  },
  {
    id: "temperature",
    label: "Temperature",
    emoji: "🌡️",
    description: "Exact nonlinear Fahrenheit (°F), Celsius (°C) & Kelvin (K)",
    defaultFrom: "f",
    defaultTo: "c",
    defaultValue: "72",
    units: [
      { id: "f", symbol: "°F", name: "Fahrenheit", pluralName: "Degrees Fahrenheit", system: "imperial" },
      { id: "c", symbol: "°C", name: "Celsius", pluralName: "Degrees Celsius", system: "metric" },
      { id: "k", symbol: "K", name: "Kelvin", pluralName: "Kelvin", system: "si" },
    ],
  },
  {
    id: "volume",
    label: "Volume",
    emoji: "🧪",
    description: "Kitchen cooking & liquid volume (mL, L, US tsp/tbsp/fl oz/cup/pint/quart/gal)",
    defaultFrom: "cup",
    defaultTo: "ml",
    defaultValue: "2",
    units: [
      { id: "ml", symbol: "mL", name: "Milliliter", pluralName: "Milliliters", system: "metric", toBaseFactor: 0.001 },
      { id: "l", symbol: "L", name: "Liter", pluralName: "Liters", system: "metric", toBaseFactor: 1 },
      { id: "tsp", symbol: "tsp", name: "US Teaspoon", pluralName: "US Teaspoons", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 768 },
      { id: "tbsp", symbol: "tbsp", name: "US Tablespoon", pluralName: "US Tablespoons", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 256 },
      { id: "fl-oz", symbol: "fl oz", name: "US Fluid Ounce", pluralName: "US Fluid Ounces", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 128 },
      { id: "cup", symbol: "cup", name: "US Cup", pluralName: "US Cups", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 16 },
      { id: "pint", symbol: "pt", name: "US Pint", pluralName: "US Pints", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 8 },
      { id: "quart", symbol: "qt", name: "US Quart", pluralName: "US Quarts", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS / 4 },
      { id: "gal", symbol: "gal", name: "US Gallon", pluralName: "US Gallons", system: "imperial", toBaseFactor: US_GALLON_IN_LITERS },
    ],
  },
  {
    id: "area",
    label: "Area",
    emoji: "🗺️",
    description: "Real estate, floor plans & land measurement (sq ft, sq m, acres, hectares)",
    defaultFrom: "sq-ft",
    defaultTo: "sq-m",
    defaultValue: "1000",
    units: [
      { id: "sq-ft", symbol: "sq ft", name: "Square Foot", pluralName: "Square Feet", system: "imperial", toBaseFactor: 0.3048 * 0.3048 },
      { id: "sq-m", symbol: "sq m", name: "Square Meter", pluralName: "Square Meters", system: "metric", toBaseFactor: 1 },
      { id: "acre", symbol: "acre", name: "Acre", pluralName: "Acres", system: "imperial", toBaseFactor: 43560 * 0.3048 * 0.3048 },
      { id: "hectare", symbol: "ha", name: "Hectare", pluralName: "Hectares", system: "metric", toBaseFactor: 10000 },
      { id: "sq-mi", symbol: "sq mi", name: "Square Mile", pluralName: "Square Miles", system: "imperial", toBaseFactor: 1609.344 * 1609.344 },
      { id: "sq-km", symbol: "sq km", name: "Square Kilometer", pluralName: "Square Kilometers", system: "metric", toBaseFactor: 1_000_000 },
    ],
  },
  {
    id: "speed",
    label: "Speed",
    emoji: "💨",
    description: "Driving, running, physics & marine speeds (mph, km/h, m/s, knots)",
    defaultFrom: "mph",
    defaultTo: "kmh",
    defaultValue: "65",
    units: [
      { id: "mph", symbol: "mph", name: "Miles per Hour", pluralName: "Miles per Hour", system: "imperial", toBaseFactor: 1609.344 / 3600 },
      { id: "kmh", symbol: "km/h", name: "Kilometers per Hour", pluralName: "Kilometers per Hour", system: "metric", toBaseFactor: 1000 / 3600 },
      { id: "ms", symbol: "m/s", name: "Meters per Second", pluralName: "Meters per Second", system: "si", toBaseFactor: 1 },
      { id: "knots", symbol: "kn", name: "Knot", pluralName: "Knots", system: "imperial", toBaseFactor: 1852 / 3600 },
    ],
  },
];

export const UNIT_CATEGORY_MAP: Record<UnitCategoryId, UnitCategoryDef> = Object.fromEntries(
  UNIT_CATEGORIES.map((c) => [c.id, c]),
) as Record<UnitCategoryId, UnitCategoryDef>;

export const QUICK_CONVERSION_CHIPS: QuickConversionChip[] = [
  {
    id: "cm-to-in",
    label: "cm → in",
    categoryId: "length",
    fromUnitId: "cm",
    toUnitId: "in",
    sampleValue: "100",
  },
  {
    id: "kg-to-lb",
    label: "kg → lb",
    categoryId: "weight",
    fromUnitId: "kg",
    toUnitId: "lb",
    sampleValue: "70",
  },
  {
    id: "f-to-c",
    label: "°F → °C",
    categoryId: "temperature",
    fromUnitId: "f",
    toUnitId: "c",
    sampleValue: "72",
  },
  {
    id: "mi-to-km",
    label: "miles → km",
    categoryId: "length",
    fromUnitId: "mi",
    toUnitId: "km",
    sampleValue: "5",
  },
  {
    id: "cups-to-ml",
    label: "cups → mL",
    categoryId: "volume",
    fromUnitId: "cup",
    toUnitId: "ml",
    sampleValue: "2",
  },
  {
    id: "mph-to-kmh",
    label: "mph → km/h",
    categoryId: "speed",
    fromUnitId: "mph",
    toUnitId: "kmh",
    sampleValue: "65",
  },
];

export const TEMPERATURE_LANDMARKS: TemperatureLandmark[] = [
  { label: "-40°F = -40°C", valueF: "-40", note: "Crossover point" },
  { label: "32°F (0°C)", valueF: "32", note: "Water freezes" },
  { label: "72°F (22.2°C)", valueF: "72", note: "Room temp" },
  { label: "98.6°F (37°C)", valueF: "98.6", note: "Body temp" },
  { label: "212°F (100°C)", valueF: "212", note: "Water boils" },
];

export function getUnitDef(categoryId: UnitCategoryId, unitId: string): UnitDef {
  const cat = UNIT_CATEGORY_MAP[categoryId];
  const found = cat.units.find((u) => u.id === unitId);
  if (!found) {
    throw new Error(`Unknown unit "${unitId}" in category "${categoryId}"`);
  }
  return found;
}

function normalizeZero(n: number): number {
  return Object.is(n, -0) || Math.abs(n) < 1e-13 ? 0 : n;
}

export function convertTemperature(value: number, fromUnitId: string, toUnitId: string): number {
  if (!Number.isFinite(value)) return Number.NaN;
  if (fromUnitId === toUnitId) return normalizeZero(value);

  // Convert to Celsius first
  let celsius: number;
  if (fromUnitId === "c") {
    celsius = value;
  } else if (fromUnitId === "f") {
    celsius = ((value - 32) * 5) / 9;
  } else if (fromUnitId === "k") {
    celsius = value - 273.15;
  } else {
    throw new Error(`Unknown temperature unit: ${fromUnitId}`);
  }

  // Convert Celsius to target
  let result: number;
  if (toUnitId === "c") {
    result = celsius;
  } else if (toUnitId === "f") {
    result = (celsius * 9) / 5 + 32;
  } else if (toUnitId === "k") {
    result = celsius + 273.15;
  } else {
    throw new Error(`Unknown temperature unit: ${toUnitId}`);
  }

  return normalizeZero(result);
}

export function convertUnitValue(
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  value: number,
): number {
  if (!Number.isFinite(value)) return Number.NaN;
  if (fromUnitId === toUnitId) return normalizeZero(value);

  if (categoryId === "temperature") {
    return convertTemperature(value, fromUnitId, toUnitId);
  }

  const fromUnit = getUnitDef(categoryId, fromUnitId);
  const toUnit = getUnitDef(categoryId, toUnitId);
  if (fromUnit.toBaseFactor === undefined || toUnit.toBaseFactor === undefined) {
    throw new Error(`Missing toBaseFactor for ${categoryId}: ${fromUnitId} -> ${toUnitId}`);
  }

  const baseValue = value * fromUnit.toBaseFactor;
  return normalizeZero(baseValue / toUnit.toBaseFactor);
}

/**
 * Formats a numeric conversion result for clean human display with thousands separators
 * and sensible precision while trimming floating-point dust.
 */
export function formatUnitNumber(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) return "—";
  const cleaned = normalizeZero(value);
  if (cleaned === 0) return "0";

  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return cleaned.toExponential(4).replace(/\.?0+e/, "e");
  }

  let decimals = maxDecimals;
  if (abs >= 10000) decimals = Math.min(maxDecimals, 2);
  else if (abs >= 1000) decimals = Math.min(maxDecimals, 3);
  else if (abs >= 100) decimals = Math.min(maxDecimals, 4);
  else if (abs >= 10) decimals = Math.min(maxDecimals, 4);

  const rounded = Number(cleaned.toFixed(decimals));
  const [intPart, decPart] = rounded.toFixed(decimals).split(".");
  const intFormatted = Number(intPart).toLocaleString("en-US");
  const trimmedDec = decPart ? decPart.replace(/0+$/, "") : "";
  if (rounded < 0 && intPart === "-0") {
    return trimmedDec ? `-0.${trimmedDec}` : "0";
  }
  return trimmedDec ? `${intFormatted}.${trimmedDec}` : intFormatted;
}

/**
 * Formats a numeric result into a plain editable string (no commas) for bidirectional inputs.
 */
export function formatUnitInputString(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value)) return "";
  const cleaned = normalizeZero(value);
  if (cleaned === 0) return "0";
  const abs = Math.abs(cleaned);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return cleaned.toPrecision(6);
  }
  const fixed = cleaned.toFixed(maxDecimals);
  return fixed.replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "");
}

export function parseNumericInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/,/g, "");
  if (!trimmed || trimmed === "-" || trimmed === "." || trimmed === "-.") {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function getConversionFormula(
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  sampleValue?: number | null,
): ConversionFormulaInfo {
  const fromUnit = getUnitDef(categoryId, fromUnitId);
  const toUnit = getUnitDef(categoryId, toUnitId);

  if (fromUnitId === toUnitId) {
    return {
      baseFormula: `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`,
      inverseFormula: null,
      workedFormula:
        sampleValue !== null && sampleValue !== undefined && Number.isFinite(sampleValue)
          ? `${formatUnitNumber(sampleValue, 4)} ${fromUnit.symbol} = ${formatUnitNumber(sampleValue, 4)} ${toUnit.symbol}`
          : null,
    };
  }

  if (categoryId === "temperature") {
    const key = `${fromUnitId}->${toUnitId}`;
    const hasSample = sampleValue !== null && sampleValue !== undefined && Number.isFinite(sampleValue);
    const result = hasSample ? convertTemperature(sampleValue, fromUnitId, toUnitId) : null;
    const vStr = hasSample ? formatUnitNumber(sampleValue, 4) : "";
    const rStr = result !== null ? formatUnitNumber(result, 4) : "";

    switch (key) {
      case "f->c":
        return {
          baseFormula: "(°F − 32) × 5/9 = °C",
          inverseFormula: "(°C × 9/5) + 32 = °F",
          workedFormula: hasSample ? `(${vStr} − 32) × 5/9 = ${rStr} °C` : null,
        };
      case "c->f":
        return {
          baseFormula: "(°C × 9/5) + 32 = °F",
          inverseFormula: "(°F − 32) × 5/9 = °C",
          workedFormula: hasSample ? `(${vStr} × 9/5) + 32 = ${rStr} °F` : null,
        };
      case "c->k":
        return {
          baseFormula: "°C + 273.15 = K",
          inverseFormula: "K − 273.15 = °C",
          workedFormula: hasSample ? `${vStr} + 273.15 = ${rStr} K` : null,
        };
      case "k->c":
        return {
          baseFormula: "K − 273.15 = °C",
          inverseFormula: "°C + 273.15 = K",
          workedFormula: hasSample ? `${vStr} − 273.15 = ${rStr} °C` : null,
        };
      case "f->k":
        return {
          baseFormula: "(°F − 32) × 5/9 + 273.15 = K",
          inverseFormula: "(K − 273.15) × 9/5 + 32 = °F",
          workedFormula: hasSample ? `(${vStr} − 32) × 5/9 + 273.15 = ${rStr} K` : null,
        };
      case "k->f":
        return {
          baseFormula: "(K − 273.15) × 9/5 + 32 = °F",
          inverseFormula: "(°F − 32) × 5/9 + 273.15 = K",
          workedFormula: hasSample ? `(${vStr} − 273.15) × 9/5 + 32 = ${rStr} °F` : null,
        };
      default:
        return { baseFormula: "", inverseFormula: null, workedFormula: null };
    }
  }

  const unitFactor = convertUnitValue(categoryId, fromUnitId, toUnitId, 1);
  const inverseFactor = convertUnitValue(categoryId, toUnitId, fromUnitId, 1);
  const factorStr = formatUnitNumber(unitFactor, 6);
  const invStr = formatUnitNumber(inverseFactor, 6);

  const hasSample = sampleValue !== null && sampleValue !== undefined && Number.isFinite(sampleValue);
  const worked = hasSample
    ? `${formatUnitNumber(sampleValue, 4)} ${fromUnit.symbol} × ${factorStr} = ${formatUnitNumber(
        convertUnitValue(categoryId, fromUnitId, toUnitId, sampleValue),
        4,
      )} ${toUnit.symbol}`
    : null;

  return {
    baseFormula: `1 ${fromUnit.symbol} = ${factorStr} ${toUnit.symbol}`,
    inverseFormula: `1 ${toUnit.symbol} = ${invStr} ${fromUnit.symbol}`,
    workedFormula: worked,
  };
}

export function convertToAllUnits(
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  value: number | null,
): AllUnitConversionItem[] {
  const category = UNIT_CATEGORY_MAP[categoryId];
  return category.units.map((unit) => {
    const converted =
      value !== null && Number.isFinite(value)
        ? convertUnitValue(categoryId, fromUnitId, unit.id, value)
        : Number.NaN;
    return {
      unit,
      value: converted,
      formatted: Number.isFinite(converted) ? formatUnitNumber(converted, 5) : "—",
      isSource: unit.id === fromUnitId,
      isTarget: unit.id === toUnitId,
    };
  });
}

export function formatUnitSummary(
  categoryId: UnitCategoryId,
  fromUnitId: string,
  toUnitId: string,
  inputValue: number,
  outputValue: number,
): string {
  const category = UNIT_CATEGORY_MAP[categoryId];
  const fromUnit = getUnitDef(categoryId, fromUnitId);
  const toUnit = getUnitDef(categoryId, toUnitId);
  const formula = getConversionFormula(categoryId, fromUnitId, toUnitId, inputValue);

  const lines = [
    `Unit Conversion (${category.label})`,
    `${formatUnitNumber(inputValue, 6)} ${fromUnit.symbol} = ${formatUnitNumber(outputValue, 6)} ${toUnit.symbol}`,
    `Formula: ${formula.baseFormula}`,
  ];
  if (formula.workedFormula) {
    lines.push(`Step: ${formula.workedFormula}`);
  }
  lines.push("Calculated with https://randomtopics.app/unit-converter");
  return lines.join("\n");
}

export const UNIT_REFERENCE_TABLE: UnitReferenceRow[] = [
  {
    category: "Length",
    fromLabel: "1 in",
    toLabel: "2.54 cm",
    exactRelation: "1 ft = 30.48 cm · 1 yd = 0.9144 m",
    everydayExample: "6 ft height = 182.88 cm",
  },
  {
    category: "Length",
    fromLabel: "1 mi",
    toLabel: "1.609344 km",
    exactRelation: "1 km = 0.621371 mi",
    everydayExample: "5K race = 3.11 mi · Marathon = 26.22 mi",
  },
  {
    category: "Weight",
    fromLabel: "1 lb",
    toLabel: "0.453592 kg",
    exactRelation: "1 kg = 2.204623 lb · 1 st = 14 lb",
    everydayExample: "150 lb = 68.04 kg · 1 oz = 28.35 g",
  },
  {
    category: "Temperature",
    fromLabel: "32 °F",
    toLabel: "0 °C (273.15 K)",
    exactRelation: "°C = (°F − 32) × 5/9",
    everydayExample: "-40°F = -40°C · 72°F = 22.2°C · 212°F = 100°C",
  },
  {
    category: "Volume",
    fromLabel: "1 US cup",
    toLabel: "236.59 mL",
    exactRelation: "1 US gal = 3.785412 L · 1 fl oz = 29.57 mL",
    everydayExample: "1 tbsp = 14.79 mL · 1 tsp = 4.93 mL",
  },
  {
    category: "Area",
    fromLabel: "1 acre",
    toLabel: "43,560 sq ft",
    exactRelation: "1 ha = 2.471054 acres · 1 sq m = 10.7639 sq ft",
    everydayExample: "1,000 sq ft apartment = 92.90 sq m",
  },
  {
    category: "Speed",
    fromLabel: "60 mph",
    toLabel: "96.56 km/h",
    exactRelation: "1 mph = 1.609344 km/h · 1 knot = 1.15078 mph",
    everydayExample: "100 km/h highway = 62.14 mph",
  },
];
