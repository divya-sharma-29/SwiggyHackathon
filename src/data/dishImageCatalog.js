const dishImageCatalog = [
  {
    name: "Chicken pulao",
    aliases: ["chicken pulao", "chicken palav", "chicken pulav"],
    image:
      "https://upload.wikimedia.org/wikipedia/commons/f/fe/Chicken_Pulao.jpg",
  },
  {
    name: "Egg curry with roti",
    aliases: ["egg curry with roti", "egg curry", "egg curry with roti chawal"],
    image:
      "https://upload.wikimedia.org/wikipedia/commons/f/f0/Egg_curry_with_roti_chawal.jpg",
  },
];

const normalizeDishName = (dishName) =>
  (dishName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export const getExactDishImage = (dishName) => {
  const normalizedName = normalizeDishName(dishName);
  const match = dishImageCatalog.find(({ name, aliases }) =>
    [name, ...aliases].some(
      (alias) =>
        normalizeDishName(alias) === normalizedName ||
        normalizedName.includes(normalizeDishName(alias)),
    ),
  );
  return match?.image || null;
};
