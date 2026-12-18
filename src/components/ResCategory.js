import { ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import CategoryItems from "./CategoryItems";

const ResCategory = ({ data }) => {
  const [showItems, setShowItems] = useState(true);

  return (
    <section className="menu-category">
      <button
        className="menu-category-toggle"
        type="button"
        aria-expanded={showItems}
        onClick={() => setShowItems((visible) => !visible)}
      >
        <span>
          {data?.title} ({data?.itemCards?.length || 0})
        </span>
        {showItems ? (
          <ChevronUp size={19} aria-hidden="true" />
        ) : (
          <ChevronDown size={19} aria-hidden="true" />
        )}
      </button>
      {showItems && (
        <div className="menu-category-content">
          <CategoryItems items={data?.itemCards || []} />
        </div>
      )}
    </section>
  );
};

export default ResCategory;
