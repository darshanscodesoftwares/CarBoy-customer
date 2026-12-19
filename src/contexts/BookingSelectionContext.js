import { createContext, useContext } from "react";

export const BookingSelectionContext = createContext(null);

export function useBookingSelection() {
  return useContext(BookingSelectionContext);
}
