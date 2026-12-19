const normalize = (value) =>
  (value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const components = {
  poha: { ingredients:["Flattened rice (poha)", "Onion", "Mustard seeds", "Green chillies", "Curry leaves", "Peanuts", "Turmeric", "Cooking oil", "Coriander leaves", "Lemon", "Salt"], serving:"Approximately 200 g", nutrition:{ calories:250,protein:5,carbohydrates:40,fat:8,fibre:4,sodium:420 }, category:"Vegetarian", allergens:["Peanuts"] },
  upma: { ingredients:["Semolina (rava)", "Onion", "Green chillies", "Curry leaves", "Mustard seeds", "Vegetables", "Cooking oil", "Salt"], serving:"Approximately 200 g", nutrition:{ calories:240,protein:6,carbohydrates:38,fat:7,fibre:5,sodium:430 }, category:"Vegetarian", allergens:["Gluten"] },
  "sabudana khichdi": { ingredients:["Sabudana (tapioca pearls)", "Potato", "Peanuts", "Cumin", "Green chillies", "Curry leaves", "Cooking oil", "Coriander leaves", "Salt"], serving:"Approximately 200 g", nutrition:{ calories:320,protein:5,carbohydrates:52,fat:10,fibre:3,sodium:380 }, category:"Vegetarian", allergens:["Peanuts"] },
  idli: { ingredients:["Parboiled rice", "Urad dal", "Fenugreek seeds", "Salt"], serving:"2 idlis (approximately 120 g)", nutrition:{ calories:140,protein:5,carbohydrates:28,fat:1,fibre:2,sodium:240 }, category:"Vegetarian", allergens:["Legumes"] },
  dosa: { ingredients:["Rice", "Urad dal", "Fenugreek seeds", "Salt", "Cooking oil"], serving:"1 medium dosa (approximately 150 g)", nutrition:{ calories:240,protein:6,carbohydrates:42,fat:5,fibre:3,sodium:360 }, category:"Vegetarian", allergens:["Legumes"] },
  rice: { ingredients:["Rice", "Water", "Salt"], serving:"1 cup cooked rice (approximately 150 g)", nutrition:{ calories:205,protein:4,carbohydrates:45,fat:1,fibre:1,sodium:2 }, category:"Vegetarian", allergens:[] },
  roti: { ingredients:["Whole wheat flour", "Water", "Salt", "Cooking oil"], serving:"2 medium rotis (approximately 80 g)", nutrition:{ calories:220,protein:7,carbohydrates:43,fat:3,fibre:6,sodium:330 }, category:"Vegetarian", allergens:["Gluten","Wheat"] },
  paratha: { ingredients:["Whole wheat flour", "Potato", "Green chillies", "Coriander", "Spices", "Cooking oil", "Salt"], serving:"1 medium paratha (approximately 150 g)", nutrition:{ calories:300,protein:8,carbohydrates:44,fat:11,fibre:6,sodium:430 }, category:"Vegetarian", allergens:["Gluten","Wheat"] },
  curd: { ingredients:["Curd (yogurt)", "Salt"], serving:"1/2 cup (approximately 100 g)", nutrition:{ calories:75,protein:4,carbohydrates:6,fat:4,fibre:0,sodium:90 }, category:"Vegetarian", allergens:["Dairy"] },
  chole: { ingredients:["Chickpeas", "Onion", "Tomato", "Ginger", "Garlic", "Chole masala", "Cumin", "Coriander", "Cooking oil", "Salt"], serving:"1 bowl chole (approximately 180 g)", nutrition:{ calories:280,protein:10,carbohydrates:38,fat:9,fibre:10,sodium:560 }, category:"Vegetarian", allergens:[] },
  rajma: { ingredients:["Kidney beans", "Tomato", "Onion", "Ginger", "Garlic", "Cumin", "Coriander", "Cooking oil", "Salt"], serving:"1 bowl rajma (approximately 180 g)", nutrition:{ calories:250,protein:12,carbohydrates:37,fat:6,fibre:11,sodium:550 }, category:"Vegetarian", allergens:["Legumes"] },
  kadhi: { ingredients:["Yogurt", "Gram flour", "Onion", "Curry leaves", "Mustard seeds", "Turmeric", "Cooking oil", "Salt"], serving:"1 bowl kadhi (approximately 200 g)", nutrition:{ calories:185,protein:8,carbohydrates:18,fat:9,fibre:3,sodium:520 }, category:"Vegetarian", allergens:["Dairy"] },
  "dal makhani": { ingredients:["Black gram", "Kidney beans", "Tomato", "Butter", "Cream", "Ginger", "Garlic", "Cumin", "Cooking oil", "Salt"], serving:"1 bowl (approximately 200 g)", nutrition:{ calories:410,protein:15,carbohydrates:48,fat:18,fibre:11,sodium:620 }, category:"Vegetarian", allergens:["Dairy","Legumes"] },
  "paneer curry": { ingredients:["Paneer", "Tomato", "Onion", "Cream", "Cashews", "Ginger", "Garlic", "Garam masala", "Cooking oil", "Salt"], serving:"1 bowl (approximately 220 g)", nutrition:{ calories:390,protein:17,carbohydrates:24,fat:26,fibre:5,sodium:620 }, category:"Vegetarian", allergens:["Dairy","Cashews"] },
  "paneer bhurji": { ingredients:["Paneer", "Onion", "Tomato", "Green chilli", "Coriander", "Turmeric", "Cooking oil", "Salt"], serving:"1 bowl (approximately 180 g)", nutrition:{ calories:300,protein:18,carbohydrates:12,fat:21,fibre:3,sodium:550 }, category:"Vegetarian", allergens:["Dairy"] },
  "egg curry": { ingredients:["Egg", "Tomato", "Onion", "Ginger", "Garlic", "Spices", "Cooking oil", "Salt"], serving:"1 bowl (approximately 220 g)", nutrition:{ calories:280,protein:16,carbohydrates:16,fat:17,fibre:3,sodium:580 }, category:"Non-vegetarian", allergens:["Egg"] },
  "chicken pulao": { ingredients:["Basmati rice", "Chicken", "Onion", "Tomato", "Yogurt", "Ginger", "Garlic", "Whole spices", "Cooking oil", "Salt"], serving:"1 plate (approximately 300 g)", nutrition:{ calories:480,protein:24,carbohydrates:58,fat:16,fibre:3,sodium:650 }, category:"Non-vegetarian", allergens:["Dairy"] },
  "chicken curry": { ingredients:["Chicken", "Tomato", "Onion", "Ginger", "Garlic", "Spices", "Cooking oil", "Salt"], serving:"1 bowl (approximately 220 g)", nutrition:{ calories:290,protein:27,carbohydrates:12,fat:16,fibre:3,sodium:620 }, category:"Non-vegetarian", allergens:[] },
  "pepper chicken": { ingredients:["Chicken", "Black pepper", "Onion", "Ginger", "Garlic", "Spices", "Cooking oil", "Salt"], serving:"1 bowl (approximately 220 g)", nutrition:{ calories:310,protein:29,carbohydrates:8,fat:18,fibre:2,sodium:640 }, category:"Non-vegetarian", allergens:[] },
  dhokla: { ingredients:["Gram flour", "Semolina", "Yogurt", "Green chilli", "Curry leaves", "Mustard seeds", "Turmeric", "Oil", "Salt"], serving:"3 pieces (approximately 150 g)", nutrition:{ calories:220,protein:8,carbohydrates:34,fat:6,fibre:3,sodium:480 }, category:"Vegetarian", allergens:["Dairy"] },
  sambar: { ingredients:["Toor dal", "Tamarind", "Drumstick", "Vegetables", "Sambar powder", "Curry leaves", "Mustard seeds", "Cooking oil", "Salt"], serving:"1 bowl (approximately 200 g)", nutrition:{ calories:150,protein:7,carbohydrates:24,fat:4,fibre:6,sodium:560 }, category:"Vegetarian", allergens:["Legumes"] },
  rasam: { ingredients:["Tomato", "Tamarind", "Toor dal", "Black pepper", "Cumin", "Curry leaves", "Mustard seeds", "Salt"], serving:"1 bowl (approximately 200 g)", nutrition:{ calories:75,protein:3,carbohydrates:14,fat:1,fibre:3,sodium:520 }, category:"Vegetarian", allergens:["Legumes"] },
};

const aliases = [
  ["kanda poha with lemon","poha"], ["batata poha","poha"], ["poha","poha"],
  ["sabudana khichdi","sabudana khichdi"], ["aloo paratha","paratha"], ["stuffed paratha","paratha"],
  ["idli","idli"], ["medu vada","vada"], ["dosa","dosa"], ["uttapam","dosa"],
  ["rajma chawal","rajma"], ["kadhi chawal","kadhi"], ["chole bhature","chole"], ["chole","chole"],
  ["dal makhani","dal makhani"], ["paneer bhurji","paneer bhurji"],
  ["paneer curry","paneer curry"], ["egg curry","egg curry"], ["chicken pulao","chicken pulao"],
  ["chicken curry","chicken curry"], ["pepper chicken","pepper chicken"],
  ["dhokla","dhokla"], ["sambar","sambar"], ["rasam","rasam"],
];

const detectComponents = (dishName) => {
  const normalized = normalize(dishName);
  const detected = new Set();
  aliases.forEach(([phrase, component]) => {
    if (normalized.includes(normalize(phrase))) detected.add(component);
  });
  Object.keys(components).forEach((component) => {
    if (normalized.includes(normalize(component)) && components[component]) detected.add(component);
  });
  if (/rice|chawal|bhaat/.test(normalized) && /rajma|kadhi|chole|chicken|paneer|dal/.test(normalized)) detected.add("rice");
  if (/roti|chapati|phulka/.test(normalized) && /chole|chicken|paneer|egg/.test(normalized)) detected.add("roti");
  if (/curd|dahi/.test(normalized) && /paratha/.test(normalized)) detected.add("curd");
  return [...detected].filter((name) => components[name]);
};

const sumNutrition = (names) => {
  const values = names.map((name) => components[name].nutrition);
  if (!values.length) return {};
  return Object.fromEntries(["calories","protein","carbohydrates","fat","fibre","sodium"].map((key) => [
    key,
    Math.round(values.reduce((sum, value) => sum + (value[key] || 0), 0)),
  ]));
};

export const findDishProfile = (dishName) => detectComponents(dishName).map((name) => components[name]);

export const inferTypicalInformation = (dishName) => {
  const names = detectComponents(dishName);
  if (!names.length) {
    return {
      names: [dishName],
      ingredients: [],
      servingSize: null,
      nutrition: {},
      category: null,
      allergens: [],
      source: "Typical recipe",
      nutritionSource: "Standard estimate unavailable",
      confidence: "Low",
    };
  }
  const profiles = names.map((name) => components[name]);
  const ingredients = [...new Set(profiles.flatMap((profile) => profile.ingredients))];
  const allergens = [...new Set(profiles.flatMap((profile) => profile.allergens))];
  const nonVegetarian = profiles.some((profile) => profile.category === "Non-vegetarian");
  const servingSize = names.length > 1
    ? `Combined standard meal: ${profiles.map((profile) => profile.serving).join(" + ")}`
    : profiles[0].serving;
  return {
    names,
    ingredients,
    servingSize,
    nutrition: sumNutrition(names),
    category: nonVegetarian ? "Non-vegetarian" : "Vegetarian",
    allergens,
    source: "Typical recipe",
    nutritionSource: "Standard recipe estimate",
    confidence: "Medium",
  };
};
