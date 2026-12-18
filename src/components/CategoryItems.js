import { useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { addItem } from "../store/cartSlice";
import FoodImage from "./FoodImage";
import VegBadge from "./VegBadge";

const CategoryItems = ({ items }) => {
  const dispatch = useDispatch();

  const handleAddItem = (item) => {
    dispatch(addItem(item));
    toast.success(`${item.card.info.name} added to your cart.`);
  };

  return (
    <div>
      {items.map((item) => {
        const info = item?.card?.info;
        if (!info) return null;

        const price = (info.price ?? info.defaultPrice ?? 0) / 100;
        return (
          <article className="menu-item" key={info.id}>
            <div className="menu-item-details">
              <span className="veg-badge">
                <VegBadge isVeg={info.isVeg === 1} />
              </span>
              <h3>{info.name}</h3>
              <p className="menu-item-price">₹{price.toFixed(0)}</p>
              {info.description && <p>{info.description}</p>}
            </div>
            <div className="menu-item-media">
              <FoodImage
                src={info.imageId}
                alt={info.name}
                className="menu-item-image"
              />
              <button
                className="add-button"
                type="button"
                onClick={() => handleAddItem(item)}
                aria-label={`Add ${info.name} to cart`}
              >
                ADD +
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
};

export default CategoryItems;
