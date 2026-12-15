import {
  Inter,
  Montserrat,
  Work_Sans,
  Playfair_Display,
  Source_Sans_3,
  Lora,
  Open_Sans,
  Cormorant_Garamond,
  Fira_Sans,
  Roboto_Slab,
  Roboto,
  Economica,
  Bricolage_Grotesque,
  Space_Grotesk,
  DM_Sans,
  Fraunces,
  JetBrains_Mono,
  Poppins,
  Charis_SIL,
  Bebas_Neue,
  DM_Mono,
  Patrick_Hand,
} from "next/font/google";

// Pre-load all fonts at build time
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});

const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-work-sans",
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair-display",
  display: "swap",
});

const sourceSans3 = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

const openSans = Open_Sans({
  subsets: ["latin"],
  variable: "--font-open-sans",
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant-garamond",
  display: "swap",
});

const firaSans = Fira_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-fira-sans",
  display: "swap",
});

const robotoSlab = Roboto_Slab({
  subsets: ["latin"],
  variable: "--font-roboto-slab",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

const economica = Economica({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-economica",
  display: "swap",
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage-grotesque",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-fraunces",
  display: "swap",
});

const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-patrick-hand",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const charisSil = Charis_SIL({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-charis-sil",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

// All font instances for className injection
export const fontInstances = {
  inter,
  montserrat,
  workSans,
  playfairDisplay,
  sourceSans3,
  lora,
  openSans,
  cormorantGaramond,
  firaSans,
  robotoSlab,
  roboto,
  economica,
  bricolageGrotesque,
  spaceGrotesk,
  dmSans,
  fraunces,
  patrickHand,
  jetbrainsMono,
  poppins,
  charisSil,
  bebasNeue,
  dmMono,
};

// Map font names (as they come from API) to CSS variables
const fontNameToVar: Record<string, string> = {
  "Inter": "var(--font-inter)",
  "Montserrat": "var(--font-montserrat)",
  "Work Sans": "var(--font-work-sans)",
  "Playfair Display": "var(--font-playfair-display)",
  "Source Sans Pro": "var(--font-source-sans)",
  "Source Sans 3": "var(--font-source-sans)",
  "Lora": "var(--font-lora)",
  "Open Sans": "var(--font-open-sans)",
  "Cormorant Garamond": "var(--font-cormorant-garamond)",
  "Fira Sans": "var(--font-fira-sans)",
  "Roboto Slab": "var(--font-roboto-slab)",
  "Roboto": "var(--font-roboto)",
  "Economica": "var(--font-economica)",
  "Bricolage Grotesque": "var(--font-bricolage-grotesque)",
  "Space Grotesk": "var(--font-space-grotesk)",
  "DM Sans": "var(--font-dm-sans)",
  "Fraunces": "var(--font-fraunces)",
  "Patrick Hand": "var(--font-patrick-hand)",
  "JetBrains Mono": "var(--font-jetbrains-mono)",
  "Poppins": "var(--font-poppins)",
  "Charis SIL": "var(--font-charis-sil)",
  "Bebas Neue": "var(--font-bebas-neue)",
  "DM Mono": "var(--font-dm-mono)",
};

// Default font (Inter)
const DEFAULT_FONT_VAR = "var(--font-inter)";

// Get CSS variable for a font name
export function getFontVar(fontName?: string): string {
  if (!fontName) return DEFAULT_FONT_VAR;
  return fontNameToVar[fontName] || DEFAULT_FONT_VAR;
}

// Get all font variable classNames for <html>
export function getAllFontVariables(): string {
  return Object.values(fontInstances)
    .map((f) => f.variable)
    .join(" ");
}

// Available font names for UI/validation
export const availableFonts = Object.keys(fontNameToVar);
