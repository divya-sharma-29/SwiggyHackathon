import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import FoodImage from "./FoodImage";

const Banner = ({ banners, selectedCategory, onSelectCategory }) => {
  const scrollerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;

    const updateScrollButtons = () => {
      setCanScrollLeft(scroller.scrollLeft > 1);
      setCanScrollRight(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
      );
    };

    updateScrollButtons();
    scroller.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      scroller.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [banners.length]);

  const scrollCategories = (direction) => {
    scrollerRef.current?.scrollBy({
      left: direction * scrollerRef.current.clientWidth * 0.5,
      behavior: "smooth",
    });
  };

  return (
    <section className="category-section" aria-labelledby="food-options-heading">
      <div className="section-heading">
        <h2 id="food-options-heading">Order our best food options</h2>
        <div className="category-controls">
          <button
            type="button"
            aria-label="Scroll food categories backward"
            onClick={() => scrollCategories(-1)}
            disabled={!canScrollLeft}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Scroll food categories forward"
            onClick={() => scrollCategories(1)}
            disabled={!canScrollRight}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="category-scroller" ref={scrollerRef}>
        {banners.map((banner) => (
          <button
            type="button"
            className={`category-tile${selectedCategory === banner.label ? " selected" : ""}`}
            key={banner.id}
            aria-pressed={selectedCategory === banner.label}
            onClick={() => onSelectCategory(banner.label)}
          >
            <FoodImage
              className={
                banner.imageId.includes("images.unsplash.com")
                  ? "category-image category-image-photo"
                  : "category-image"
              }
              src={banner.imageId}
              alt=""
            />
            <span>{banner.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default Banner;
