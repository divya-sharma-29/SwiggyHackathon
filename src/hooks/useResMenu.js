import { restaurantMenus } from "../data/mockData.js";

function useResMenu(resId) {
  return restaurantMenus[resId] || null;
}

export default useResMenu;
