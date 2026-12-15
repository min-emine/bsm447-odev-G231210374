import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@bsm447_saved_meals';

export async function getSavedMeals() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export async function isMealSaved(idMeal) {
  const list = await getSavedMeals();
  return list.some((item) => String(item.idMeal) === String(idMeal));
}

export async function toggleSavedMeal(meal) {
  const list = await getSavedMeals();
  const exists = list.some((item) => String(item.idMeal) === String(meal.idMeal));

  let updated;
  if (exists) {
    updated = list.filter((item) => String(item.idMeal) !== String(meal.idMeal));
  } else {
    const compactMeal = {
      idMeal: meal.idMeal,
      strMeal: meal.strMeal,
      strMealThumb: meal.strMealThumb,
    };
    updated = [compactMeal, ...list];
  }

  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return { saved: !exists, items: updated };
}

export async function clearSavedMeals() {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([]));
  return [];
}