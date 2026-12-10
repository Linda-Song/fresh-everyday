// Maps a product name to its photo in /public/images/products.
// One photo is shared by every product of the same kind (e.g. all apple
// products use apples.webp). Each pair is [keyword, file name].
// Keywords are short on purpose ("cherr", "strawberr"), so they match both
// singular and plural names: "Cherry" and "Cherries".
const PHOTOS: [string, string][] = [
  ["apple", "apples.webp"],
  ["cherr", "cherries.webp"],
  ["egg", "eggs.avif"],
  ["honey", "honey.avif"],
  ["peach", "peachs.jpeg"],
  ["strawberr", "strawberries.webp"],
];

// Returns the photo URL for a product name, or null if there is no match.
// The caller shows a fallback (an emoji icon) when null is returned.
export function productImage(name: string): string | null {
  const lower = name.toLowerCase();
  const hit = PHOTOS.find(([keyword]) => lower.includes(keyword));
  return hit ? `/images/products/${hit[1]}` : null;
}
