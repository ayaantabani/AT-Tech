/**
 * Server-side allowlist for download tracking. It deliberately duplicates only
 * the public project identity (never the ZIP URLs, which stay in the frontend
 * configuration unchanged).
 */
export const TRACKED_PROJECTS: Record<string, string> = {
  earthscape: 'EarthScape Climate Agency',
  physiolens: 'PhysioLens',
  'karnel-travel-guide': 'Karnel Travel Guide',
  plantpal: 'PlantPal',
};

export const TRACKED_PROJECT_SLUGS = Object.keys(TRACKED_PROJECTS);

export function projectNameFor(slug: string): string | null {
  return TRACKED_PROJECTS[slug] ?? null;
}
