/**
 * TEMPORARY PRESENTATION DEMO MODE
 * ================================
 * For tomorrow's live presentation and Jonathan's video recordings:
 * When set to `true`:
 *  - Unauthenticated access to the student dashboard is temporarily permitted.
 *  - Shows generic Demo University branding ("Demo University", "youruniversity.clearus.tech", ClearUs demo logo).
 *  - Falls back to presentation demo student profile (Chinedu Okafor Johnpaul, DEMO).
 *  - API calls gracefully fall back to mock/simulated states if DB or endpoints are unseeded/offline.
 * 
 * TO RESTORE STRICT PRODUCTION & AUTHENTICATION AFTER THE PRESENTATION:
 *  - Set NEXT_PUBLIC_DEMO_MODE to `false` for that deployment and redeploy it.
 */
export const TEMPORARY_PRESENTATION_DEMO_MODE: boolean = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';

export const DEMO_UNIVERSITY_NAME = 'Demo University';
export const DEMO_UNIVERSITY_DOMAIN = 'youruniversity.clearus.tech';

/**
 * ClearUs Environment & Simulation Mode Configuration
 *
 * - In Production (pushed to prod / NODE_ENV === 'production'):
 *   Returns false unless NEXT_PUBLIC_DEV_MODE is explicitly 'true'
 *   or TEMPORARY_PRESENTATION_DEMO_MODE is active.
 *   Ensures real live API calls are enforced, dev simulation fallbacks are disabled,
 *   and unauthenticated sessions are strictly redirected to login.
 *
 * - In Development (NODE_ENV === 'development'):
 *   Returns true (unless NEXT_PUBLIC_DEV_MODE is set to 'false'),
 *   enabling graceful padded simulations when backend is unseeded/offline.
 */
export function isDevMode(): boolean {
  if (TEMPORARY_PRESENTATION_DEMO_MODE) return true;
  if (process.env.NEXT_PUBLIC_DEV_MODE === 'false') return false;
  if (process.env.NEXT_PUBLIC_DEV_MODE === 'true') return true;
  return process.env.NODE_ENV === 'development';
}
