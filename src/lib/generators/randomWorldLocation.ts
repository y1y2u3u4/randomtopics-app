export interface LandBox {
  region: string;
  country: string;
  continent: "Africa" | "Asia" | "Europe" | "North America" | "South America" | "Oceania";
  south: number;
  north: number;
  west: number;
  east: number;
}

export const LAND_BOXES: LandBox[] = [
  { region: "Free State", country: "South Africa", continent: "Africa", south: -29.35, north: -28.45, west: 25.75, east: 26.65 },
  { region: "Northern Cape", country: "South Africa", continent: "Africa", south: -30.45, north: -29.55, west: 21.55, east: 22.45 },
  { region: "Kalahari", country: "Botswana", continent: "Africa", south: -22.95, north: -22.05, west: 22.55, east: 23.45 },
  { region: "Omaheke", country: "Namibia", continent: "Africa", south: -22.45, north: -21.55, west: 18.55, east: 19.45 },
  { region: "Central Plateau", country: "Angola", continent: "Africa", south: -13.45, north: -12.55, west: 15.55, east: 16.45 },
  { region: "Sahara", country: "Algeria", continent: "Africa", south: 25.55, north: 26.45, west: 2.55, east: 3.45 },
  { region: "Western Desert", country: "Egypt", continent: "Africa", south: 25.55, north: 26.45, west: 27.55, east: 28.45 },
  { region: "Fezzan", country: "Libya", continent: "Africa", south: 25.55, north: 26.45, west: 13.55, east: 14.45 },
  { region: "Darfur", country: "Sudan", continent: "Africa", south: 13.55, north: 14.45, west: 24.55, east: 25.45 },
  { region: "Sahel", country: "Niger", continent: "Africa", south: 14.55, north: 15.45, west: 7.55, east: 8.45 },
  { region: "Eastern Province", country: "Zambia", continent: "Africa", south: -13.95, north: -13.05, west: 31.55, east: 32.45 },
  { region: "Laikipia", country: "Kenya", continent: "Africa", south: 0.05, north: 0.55, west: 36.65, east: 37.15 },
  { region: "Rajasthan", country: "India", continent: "Asia", south: 26.55, north: 27.45, west: 72.55, east: 73.45 },
  { region: "Madhya Pradesh", country: "India", continent: "Asia", south: 23.05, north: 23.95, west: 77.55, east: 78.45 },
  { region: "Deccan Plateau", country: "India", continent: "Asia", south: 16.55, north: 17.45, west: 76.55, east: 77.45 },
  { region: "Gobi Desert", country: "Mongolia", continent: "Asia", south: 43.55, north: 44.45, west: 104.55, east: 105.45 },
  { region: "Karakum Desert", country: "Turkmenistan", continent: "Asia", south: 39.05, north: 39.95, west: 58.55, east: 59.45 },
  { region: "Central Anatolia", country: "Türkiye", continent: "Asia", south: 39.25, north: 40.15, west: 32.55, east: 33.45 },
  { region: "Najd", country: "Saudi Arabia", continent: "Asia", south: 24.55, north: 25.45, west: 44.55, east: 45.45 },
  { region: "Isfahan Province", country: "Iran", continent: "Asia", south: 32.55, north: 33.45, west: 51.55, east: 52.45 },
  { region: "Shaanxi", country: "China", continent: "Asia", south: 34.55, north: 35.45, west: 108.55, east: 109.45 },
  { region: "Sichuan Basin", country: "China", continent: "Asia", south: 30.05, north: 30.95, west: 104.55, east: 105.45 },
  { region: "Khorat Plateau", country: "Thailand", continent: "Asia", south: 15.55, north: 16.45, west: 102.55, east: 103.45 },
  { region: "Punjab", country: "Pakistan", continent: "Asia", south: 30.55, north: 31.45, west: 72.05, east: 72.95 },
  { region: "Castile and León", country: "Spain", continent: "Europe", south: 41.25, north: 41.75, west: -5.25, east: -4.75 },
  { region: "Castilla-La Mancha", country: "Spain", continent: "Europe", south: 38.75, north: 39.25, west: -3.25, east: -2.75 },
  { region: "Alentejo", country: "Portugal", continent: "Europe", south: 37.75, north: 38.25, west: -8.25, east: -7.75 },
  { region: "Centre-Val de Loire", country: "France", continent: "Europe", south: 47.25, north: 47.75, west: 1.25, east: 1.75 },
  { region: "Burgundy", country: "France", continent: "Europe", south: 46.75, north: 47.25, west: 4.25, east: 4.75 },
  { region: "Bavaria", country: "Germany", continent: "Europe", south: 48.75, north: 49.25, west: 11.25, east: 11.75 },
  { region: "Thuringia", country: "Germany", continent: "Europe", south: 50.75, north: 51.25, west: 10.75, east: 11.25 },
  { region: "Greater Poland", country: "Poland", continent: "Europe", south: 51.75, north: 52.25, west: 16.75, east: 17.25 },
  { region: "Bohemia", country: "Czechia", continent: "Europe", south: 49.55, north: 50.05, west: 14.45, east: 14.95 },
  { region: "Transylvania", country: "Romania", continent: "Europe", south: 46.05, north: 46.55, west: 24.25, east: 24.75 },
  { region: "Piedmont", country: "Italy", continent: "Europe", south: 44.75, north: 45.25, west: 7.75, east: 8.25 },
  { region: "West Midlands", country: "United Kingdom", continent: "Europe", south: 52.25, north: 52.75, west: -2.25, east: -1.75 },
  { region: "Kansas", country: "United States", continent: "North America", south: 38.05, north: 38.95, west: -99.45, east: -98.55 },
  { region: "Nebraska", country: "United States", continent: "North America", south: 41.05, north: 41.95, west: -100.45, east: -99.55 },
  { region: "Wyoming", country: "United States", continent: "North America", south: 42.55, north: 43.45, west: -107.45, east: -106.55 },
  { region: "Colorado", country: "United States", continent: "North America", south: 38.55, north: 39.45, west: -105.95, east: -105.05 },
  { region: "Arizona", country: "United States", continent: "North America", south: 34.05, north: 34.95, west: -111.45, east: -110.55 },
  { region: "New Mexico", country: "United States", continent: "North America", south: 33.55, north: 34.45, west: -106.45, east: -105.55 },
  { region: "Montana", country: "United States", continent: "North America", south: 46.55, north: 47.45, west: -110.45, east: -109.55 },
  { region: "Texas", country: "United States", continent: "North America", south: 30.55, north: 31.45, west: -100.45, east: -99.55 },
  { region: "Alberta", country: "Canada", continent: "North America", south: 52.55, north: 53.45, west: -114.45, east: -113.55 },
  { region: "Saskatchewan", country: "Canada", continent: "North America", south: 50.05, north: 50.95, west: -105.45, east: -104.55 },
  { region: "Chihuahua", country: "Mexico", continent: "North America", south: 27.55, north: 28.45, west: -106.45, east: -105.55 },
  { region: "Zacatecas", country: "Mexico", continent: "North America", south: 23.05, north: 23.95, west: -103.45, east: -102.55 },
  { region: "Córdoba", country: "Argentina", continent: "South America", south: -32.45, north: -31.55, west: -64.45, east: -63.55 },
  { region: "La Pampa", country: "Argentina", continent: "South America", south: -37.45, north: -36.55, west: -65.45, east: -64.55 },
  { region: "Mendoza", country: "Argentina", continent: "South America", south: -34.45, north: -33.55, west: -68.95, east: -68.05 },
  { region: "Chubut", country: "Argentina", continent: "South America", south: -44.45, north: -43.55, west: -68.45, east: -67.55 },
  { region: "Goiás", country: "Brazil", continent: "South America", south: -16.45, north: -15.55, west: -50.45, east: -49.55 },
  { region: "Bahia", country: "Brazil", continent: "South America", south: -12.45, north: -11.55, west: -41.45, east: -40.55 },
  { region: "Minas Gerais", country: "Brazil", continent: "South America", south: -19.45, north: -18.55, west: -44.45, east: -43.55 },
  { region: "Mato Grosso", country: "Brazil", continent: "South America", south: -13.45, north: -12.55, west: -55.45, east: -54.55 },
  { region: "Boquerón", country: "Paraguay", continent: "South America", south: -22.45, north: -21.55, west: -61.45, east: -60.55 },
  { region: "Santa Cruz", country: "Bolivia", continent: "South America", south: -17.45, north: -16.55, west: -61.45, east: -60.55 },
  { region: "Cusco", country: "Peru", continent: "South America", south: -13.95, north: -13.05, west: -72.45, east: -71.55 },
  { region: "Meta", country: "Colombia", continent: "South America", south: 3.05, north: 3.95, west: -73.45, east: -72.55 },
  { region: "Pilbara", country: "Australia", continent: "Oceania", south: -22.45, north: -21.55, west: 118.55, east: 119.45 },
  { region: "Goldfields", country: "Australia", continent: "Oceania", south: -30.45, north: -29.55, west: 121.55, east: 122.45 },
  { region: "Kimberley", country: "Australia", continent: "Oceania", south: -17.45, north: -16.55, west: 125.55, east: 126.45 },
  { region: "Barkly Tableland", country: "Australia", continent: "Oceania", south: -19.45, north: -18.55, west: 134.55, east: 135.45 },
  { region: "MacDonnell Ranges", country: "Australia", continent: "Oceania", south: -24.45, north: -23.55, west: 132.55, east: 133.45 },
  { region: "Channel Country", country: "Australia", continent: "Oceania", south: -25.45, north: -24.55, west: 141.55, east: 142.45 },
  { region: "Darling Downs", country: "Australia", continent: "Oceania", south: -27.95, north: -27.05, west: 150.55, east: 151.45 },
  { region: "Riverina", country: "Australia", continent: "Oceania", south: -35.45, north: -34.55, west: 145.55, east: 146.45 },
  { region: "Central West", country: "Australia", continent: "Oceania", south: -33.45, north: -32.55, west: 147.55, east: 148.45 },
  { region: "Wimmera", country: "Australia", continent: "Oceania", south: -37.05, north: -36.15, west: 141.55, east: 142.45 },
  { region: "Gawler Ranges", country: "Australia", continent: "Oceania", south: -32.85, north: -31.95, west: 135.05, east: 135.95 },
  { region: "Canterbury Plains", country: "New Zealand", continent: "Oceania", south: -43.7, north: -43.5, west: 171.7, east: 171.9 },
];

const radians = Math.PI / 180;
const weights = LAND_BOXES.map(({ south, north, west, east }) =>
  (east - west) * (Math.sin(north * radians) - Math.sin(south * radians))
);
const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

export function randomWorldLocation(rng: () => number = Math.random): {
  lat: number; lng: number; region: string; country: string; continent: string;
} {
  let remaining = rng() * totalWeight;
  let index = 0;
  while (index < weights.length - 1 && remaining >= weights[index]) {
    remaining -= weights[index++];
  }
  const { region, country, continent, south, north, west, east } = LAND_BOXES[index];
  const sinSouth = Math.sin(south * radians);
  const lat = Math.asin(sinSouth + rng() * (Math.sin(north * radians) - sinSouth)) / radians;
  const lng = west + rng() * (east - west);
  return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)), region, country, continent };
}

export function googleMapsUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function streetViewUrl(lat: number, lng: number) {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}
