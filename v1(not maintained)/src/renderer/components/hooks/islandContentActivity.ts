

import { createContext, useContext } from 'react';

export const IslandContentActivityContext = createContext(true);

export function useIslandContentActive(): boolean {
  return useContext(IslandContentActivityContext);
}
