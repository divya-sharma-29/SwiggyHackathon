const normalize = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const cacheKey = (dishName) => `know-your-meal-image:${normalize(dishName)}`;

const forbiddenMatches = (title, dishName) => {
  const normalizedTitle = normalize(title);
  const normalizedDish = normalize(dishName);
  if (normalizedDish.includes("pulao") && normalizedTitle.includes("biryani")) return true;
  if (normalizedDish.includes("poha") && normalizedTitle.includes("curry")) return true;
  return false;
};

const relevantMatch = (title, dishName) => {
  const normalizedTitle = normalize(title);
  const dishTokens = normalize(dishName).split(" ").filter((token) => token.length > 2);
  if (!dishTokens.length || forbiddenMatches(title, dishName)) return false;
  const matches = dishTokens.filter((token) => normalizedTitle.includes(token)).length;
  return matches >= Math.min(2, dishTokens.length);
};

export const resolveDishImage = async (dishName) => {
  const cached = window.localStorage.getItem(cacheKey(dishName));
  if (cached) return cached;

  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${dishName} Indian food`,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url",
    format: "json",
    origin: "*",
  });

  try {
    const response = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`);
    if (!response.ok) return null;
    const data = await response.json();
    const pages = Object.values(data?.query?.pages || {});
    const match = pages
      .map((page) => ({
        title: page.title?.replace(/^File:/, "") || "",
        url: page.imageinfo?.[0]?.url,
      }))
      .find(({ title, url }) => url && relevantMatch(title, dishName));
    if (match?.url) {
      window.localStorage.setItem(cacheKey(dishName), match.url);
      return match.url;
    }
  } catch {
    return null;
  }
  return null;
};
