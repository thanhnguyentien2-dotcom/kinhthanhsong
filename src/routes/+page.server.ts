import { loadHome } from '#lib/content/home.ts';
import type { PageServerLoad } from './$types';
export const load: PageServerLoad = () => loadHome();
