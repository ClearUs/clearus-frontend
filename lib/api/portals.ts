import type { ClientNavigationResponse } from './schema';
import { apiRequest } from './client';

/** The schools on ClearUs. The list is the same whichever school's API is asked, and changes rarely. */
export const listClientPortals = () => apiRequest<ClientNavigationResponse[]>('/api/v1/customers/portals/', { next: { revalidate: 300 } });
