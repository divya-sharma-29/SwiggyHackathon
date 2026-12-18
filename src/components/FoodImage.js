import foodFallback from "../images/food-curry.svg";

function FoodImage({ src, alt, ...props }) {
  const handleError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = foodFallback;
  };

  return (
    <img
      {...props}
      src={src || foodFallback}
      alt={alt || ""}
      onError={handleError}
    />
  );
}

export default FoodImage;
