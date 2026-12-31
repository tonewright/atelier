import { createContext } from "react";

export type ControlLabels = { close: string; findOption: string; noResults: string };

export const ControlMessages = createContext<ControlLabels>({
  close: "Close",
  findOption: "Find an option",
  noResults: "No results",
});
