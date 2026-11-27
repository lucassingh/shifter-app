import { Instrument_Serif } from "next/font/google";

/** Serif display de la landing: editorial y elegante, para titulares grandes. */
export const fontDisplay = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});
