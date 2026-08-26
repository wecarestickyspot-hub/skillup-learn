// src/lib/constants/categories.ts

export const CATEGORIES = [
  "HTML",
  "CSS",
  "JavaScript",
  "Python",
  "SQL",
  "Data Science",
  "Pandas",
  "Matplotlib",
  "Math for ML",
] as const;

// TypeScript magic: Isse automatically union type ban jayega:
// "HTML" | "CSS" | "JavaScript" | "Python" | "SQL" | "Data Science" | "Pandas" | "Matplotlib" | "Math for ML"
export type Category = (typeof CATEGORIES)[number];