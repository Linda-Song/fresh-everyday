export type Farm = {
  id: number;
  name: string;
  town: string;
  tags: string[];
  lat: number;
  lng: number;
};

export const categories = [
  { name: "All", icon: "🧺" },
  { name: "Apples", icon: "🍎" },
  { name: "Peaches & Nectarines", icon: "🍑" },
  { name: "Cherries", icon: "🍒" },
  { name: "Strawberries", icon: "🍓" },
  { name: "Eggs", icon: "🥚" },
  { name: "Honey", icon: "🍯" },
];
