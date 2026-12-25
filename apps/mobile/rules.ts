export type Point = { latitude: number; longitude: number };
export type Offer = { id: string; title: string; city: string; rate: number };
export type Role = "empresa" | "trabalhador";
export type Shift = {
  title: string;
  place: string;
  point: Point;
  start: number;
  end: number;
};
export type Snapshot = {
  shift: Shift;
  entry?: number;
  exit?: number;
  locationAt?: number;
  offers: Offer[];
  messages: { role: Role; text: string; time: number }[];
  qr?: string;
};
export function matches(o: Offer, city: string, minimum: number) {
  return (
    (!city.trim() || city.trim().toLowerCase() === o.city.toLowerCase()) &&
    o.rate >= minimum
  );
}
export function near(a: Point, b: Point, accuracy: number | null) {
  if (accuracy === null || accuracy < 0 || accuracy > 50) return false;
  const rad = Math.PI / 180;
  const h =
    Math.sin(((a.latitude - b.latitude) * rad) / 2) ** 2 +
    Math.cos(a.latitude * rad) *
      Math.cos(b.latitude * rad) *
      Math.sin(((a.longitude - b.longitude) * rad) / 2) ** 2;
  return 12742000 * Math.asin(Math.sqrt(h)) + accuracy <= 150;
}
