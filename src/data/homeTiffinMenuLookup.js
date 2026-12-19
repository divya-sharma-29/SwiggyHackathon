import menuData from "./homeTiffinMenuData.json";

const cuisineAliases = {
  "north indian meals": "North Indian",
  "south indian meals": "South Indian",
  "maharashtrian meals": "Maharashtrian",
  "gujarati thali": "Gujarati",
  "rajasthani meals": "Rajasthani",
  "bengali meals": "Bengali",
  "punjabi meals": "Punjabi",
  "kerala meals": "Kerala",
  "andhra & telangana meals": "Andhra & Telangana",
  "healthy & diet meals": "Healthy & Diet",
  "jain meals": "Jain",
  "simple homemade vegetarian meals": "Simple Homemade Vegetarian",
  "coastal karnataka meals": "Coastal Karnataka",
  "tamil nadu home meals": "Tamil Nadu Home",
  "goan homestyle meals": "Goan Homestyle",
  "kashmiri meals": "Kashmiri",
  "odia home meals": "Odia",
  "sindhi meals": "Sindhi",
};

const normalize = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const dayNumber = (day) => {
  const dayNames = ["monday","tuesday","wednesday","thursday","friday","saturday","sunday"];
  const normalizedDay = normalize(day);
  const index = dayNames.indexOf(normalizedDay);
  if (index >= 0) return `Day ${index + 1}`;
  const match = (day || "").match(/(\d+)/);
  return match ? `Day ${match[1]}` : day;
};

const scoreDishMatch = (left, right) => {
  const leftTokens = new Set(normalize(left).split(" ").filter((token) => token.length > 2));
  const rightTokens = new Set(normalize(right).split(" ").filter((token) => token.length > 2));
  if (!leftTokens.size || !rightTokens.size) return 0;
  let matches = 0;
  leftTokens.forEach((token) => {
    if (rightTokens.has(token)) matches += 1;
  });
  return matches / Math.max(leftTokens.size, rightTokens.size);
};

export const findHomeTiffinMenuInformation = (cuisine, day, meal, dish) => {
  const normalizedCuisine = normalize(cuisine);
  const menuCuisine =
    cuisineAliases[normalizedCuisine] ||
    Object.values(cuisineAliases).find(
      (alias) => normalize(alias) === normalizedCuisine,
    ) ||
    cuisine;

  const dayText = dayNumber(day);
  const normalizedMeal = normalize(meal);
  const candidates = menuData.filter(
    (row) =>
      normalize(row.cuisine) === normalize(menuCuisine) &&
      normalize(row.day) === normalize(dayText) &&
      normalize(row.meal) === normalizedMeal,
  );

  if (!candidates.length) return null;

  const exact = candidates.find(
    (row) => normalize(row.dish) === normalize(dish),
  );
  if (exact) return exact;

  const scored = candidates
    .map((row) => ({ row, score: scoreDishMatch(row.dish, dish) }))
    .sort((left, right) => right.score - left.score);
  return scored[0]?.score >= 0.45 ? scored[0].row : null;
};
