import breakfastImg from '../assets/images/meal_breakfast_local_1798080888479.jpg';
import lunchImg from '../assets/images/meal_lunch_beans_1798080886125.jpg';
import snackImg from '../assets/images/meal_snack_nuts_1798080887810.jpg';
import dinnerImg from '../assets/images/meal_dinner_cassava_1798080887925.jpg';

export const budgetLimits = {
  dailyCeiling: 'NLe 50',
  weeklyCeiling: 'NLe 350',
  supplementsNote: 'Optional — no mass-gainer supplement is needed.',
  disclaimer: 'The aim is to improve your usual meals, not replace them. Prices vary by market, season and portion size. If you do not know your weight, do not guess a calorie or protein target.',
};

export const mealCategories = [
  {
    id: 'breakfast',
    name: 'Breakfast',
    text: 'Usual breakfast + an egg or a small handful of groundnuts. Add a banana when available.',
    image: breakfastImg,
    affordableAlternative: 'Oats, bread or leftover rice paired with roasted groundnuts.',
    focusLabel: 'Start with protein + fruit',
  },
  {
    id: 'lunch',
    name: 'Lunch',
    text: 'Rice with beans/cowpeas and vegetables or cassava leaves. Add fish, egg or chicken when affordable.',
    image: lunchImg,
    affordableAlternative: 'Larger bean/cowpea portion when fish or meat prices spike.',
    focusLabel: 'Plant protein + energy',
  },
  {
    id: 'snack',
    name: 'Snack',
    text: 'Groundnuts, banana, bread or leftover beans. Choose what fits the budget.',
    image: snackImg,
    affordableAlternative: 'Small roasted groundnut packet or ripe banana between meals.',
    focusLabel: 'Convenient extra calories',
  },
  {
    id: 'dinner',
    name: 'Dinner',
    text: 'Rice, cassava or sweet potato with beans, fish or eggs and vegetables.',
    image: dinnerImg,
    affordableAlternative: 'Sweet potato or cassava paired with seasoned beans and greens.',
    focusLabel: 'Recovery & overnight fuel',
  },
];

// Clearly labeled general guidance — no fabricated exact market prices or lab macros.
export const budgetPriorities = [
  {
    id: 'beans',
    name: 'Beans and cowpeas',
    role: 'Useful plant protein',
    detail: 'Buy dry in bulk if practical to lower cost per serving.',
    proteinEstimate: 'High plant protein (varies by portion)',
    priceGuidance: 'Typically one of the lowest-cost staples — check local market pricing.',
    alternative: 'Split peas or lentils when available.',
  },
  {
    id: 'groundnuts',
    name: 'Groundnuts',
    role: 'Energy-dense add-on',
    detail: 'Easy to add to meals and snacks; portions can be small.',
    proteinEstimate: 'Moderate protein + healthy fats',
    priceGuidance: 'Small daily portions help stay well under NLe 50/day.',
    alternative: 'Groundnut paste/soup stirred into rice or cassava.',
  },
  {
    id: 'eggs',
    name: 'Eggs',
    role: 'Convenient complete protein',
    detail: 'Simple to boil or fry alongside usual breakfast or rice.',
    proteinEstimate: 'Complete protein (standard egg ~6 g, varies by size)',
    priceGuidance: 'Buy per piece or tray depending on local market price.',
    alternative: 'Extra beans/cowpeas on days eggs are priced higher.',
  },
  {
    id: 'fish',
    name: 'Fish',
    role: 'Lean quality protein',
    detail: 'Include when affordable; smaller portions still help.',
    proteinEstimate: 'High complete protein',
    priceGuidance: 'Market & seasonal pricing varies significantly.',
    alternative: 'Dried fish seasoning combined with beans for flavor and protein.',
  },
  {
    id: 'staples',
    name: 'Rice, cassava and sweet potato',
    role: 'Training energy',
    detail: 'Fuel workouts and help meet daily energy needs.',
    proteinEstimate: 'Primary carbohydrate energy source',
    priceGuidance: 'Use your household staples rather than buying extra specialty foods.',
    alternative: 'Mix between rice, boiled cassava and sweet potato based on price.',
  },
  {
    id: 'produce',
    name: 'Vegetables & bananas',
    role: 'Micronutrients & fiber',
    detail: 'Include cassava leaves, local greens and bananas when available.',
    proteinEstimate: 'Vitamins, minerals and potassium',
    priceGuidance: 'Choose whatever greens and fruit are in season.',
    alternative: 'Whatever leafy vegetables are freshest and most affordable.',
  },
];

export const dailyMealChecklistTemplate = [
  { id: 'breakfast', label: 'Breakfast with protein add-on (egg or groundnuts)' },
  { id: 'lunch', label: 'Lunch with beans/cowpeas, rice & greens' },
  { id: 'snack', label: 'Budget-friendly snack (groundnuts, banana or bread)' },
  { id: 'dinner', label: 'Dinner with staple carbs + protein + vegetables' },
  { id: 'water', label: 'Drank regular water throughout the day' },
];
