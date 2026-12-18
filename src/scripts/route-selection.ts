import { REVIEW_CENTER, distanceKm, validPoint, type GeoPoint } from '../lib/destination-area-review';

export const readRoutePoint = (lat: string, lng: string): GeoPoint | null => {
  if (!lat.trim() || !lng.trim()) return null;
  const point: GeoPoint = [Number(lat), Number(lng)];
  return validPoint(point) && distanceKm(REVIEW_CENTER, point) <= 12 ? point : null;
};

export const spotKey = (spot: { lat: number; lng: number }) => `${Number(spot.lat).toFixed(6)},${Number(spot.lng).toFixed(6)}`;

// GPS is requested when calculation starts. Neither a GPS watch nor a CMS
// refresh may re-enable the button while a route request is running.
export const syncRouteCalculationState = () => {
  const button = document.getElementById('rbCalcBtn') as HTMLButtonElement | null;
  if (!button) return;
  const kind = document.querySelector<HTMLInputElement>('input[name="rbDestinationKind"]:checked')?.value ?? 'trail';
  const trail = document.getElementById('rbTrailSelect') as HTMLSelectElement | null;
  const lat = (document.getElementById('destinationLat') as HTMLInputElement | null)?.value ?? '';
  const lng = (document.getElementById('destinationLng') as HTMLInputElement | null)?.value ?? '';
  button.disabled = button.dataset.busy === 'true' || document.body.classList.contains('navigation-active') ||
    (kind === 'trail' ? !trail?.value : !readRoutePoint(lat, lng));
};
