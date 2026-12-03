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
export const farms: Farm[] = [
  {
    id: 1,
    name: "Llandilo Farm",
    town: "Llandilo",
    tags: ["Eggs"],
    lat: -33.68,
    lng: 150.74,
  },
  {
    id: 2,
    name: "Canoelands Orchard",
    town: "Canoelands",
    tags: ["Apples", "Cherries", "Honey"],
    lat: -33.55,
    lng: 150.97,
  },
  {
    id: 3,
    name: "Hilltops Free Range",
    town: "Young",
    tags: ["Eggs"],
    lat: -34.31,
    lng: 148.3,
  },
  {
    id: 4,
    name: "Mouat's Farm",
    town: "Hawkesbury",
    tags: ["Eggs", "Strawberries"],
    lat: -33.6,
    lng: 150.8,
  },
  {
    id: 5,
    name: "Holbrook Honey",
    town: "Holbrook",
    tags: ["Honey", "Eggs"],
    lat: -35.73,
    lng: 147.31,
  },
];
