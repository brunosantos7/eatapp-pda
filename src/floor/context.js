import { createContext, useContext } from 'react';

export const FloorContext = createContext(null);

export function useFloor() {
  return useContext(FloorContext);
}
