import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addItem } from "../../store/cartSlice";
import { TIFFIN_MEALS } from "../../data/homeTiffinData";
import { getMenuMealPrice } from "../../utils/homeTiffinPricing";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const PLAN_TYPES = [
  { id: "daily", label: "Daily order", detail: "Pay per meal" },
  { id: "weekly", label: "Weekly plan", detail: "7-day menu" },
  { id: "monthly", label: "Monthly plan", detail: "4-week schedule" },
];

const currency = (amount) =>
  `₹${Math.round(amount).toLocaleString("en-IN")}`;

export default function PlanSelector({
  provider,
  canOrder = true,
  deliveryMessage,
  deliveryLocation,
}) {
  const dispatch = useDispatch();
  const [planType, setPlanType] = useState("daily");
  const [selectedDay, setSelectedDay] = useState("Monday");
  const [selectedDays, setSelectedDays] = useState(DAYS);
  const [selectedMeals, setSelectedMeals] = useState(["lunch"]);
  const [addedToCart, setAddedToCart] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(
    deliveryLocation?.label || "",
  );
  const [contactPhone, setContactPhone] = useState("");

  const availableMealIds = provider.mealsAvailable.map((label) =>
    TIFFIN_MEALS.find((meal) => meal.label === label)?.id,
  );
  const activeDays = planType === "daily" ? [selectedDay] : selectedDays;
  const menuFor = (day, mealId) =>
    provider.weeklyMenu.find((item) => item.day === day)?.meals[mealId];
  const subtotal = useMemo(() => {
    if (planType === "daily") {
      const dish = menuFor(selectedDay, selectedMeals[0])?.dish || "";
      return getMenuMealPrice(provider, selectedDay, selectedMeals[0], dish) * 100;
    }
    const subscriptionPrice =
      planType === "weekly"
        ? provider.weeklySubscriptionPrice
        : provider.monthlySubscriptionPrice;
    return Math.round(
      subscriptionPrice *
        100 *
        (activeDays.length / DAYS.length) *
        selectedMeals.length,
    );
  }, [
    activeDays.length,
    planType,
    provider.monthlySubscriptionPrice,
    provider.pricePerMeal,
    provider.weeklySubscriptionPrice,
    selectedDay,
    selectedMeals,
    selectedMeals.length,
  ]);
  const hasSelection = activeDays.length > 0 && selectedMeals.length > 0;

  const changePlan = (nextPlan) => {
    setPlanType(nextPlan);
    setAddedToCart(false);
    setSelectedDays(nextPlan === "daily" ? ["Monday"] : DAYS);
  };

  const toggleDay = (day) => {
    setSelectedDays((current) =>
      current.includes(day)
        ? current.filter((selected) => selected !== day)
        : DAYS.filter((option) => option === day || current.includes(option)),
    );
    setAddedToCart(false);
  };

  const toggleMeal = (mealId) => {
    setSelectedMeals((current) =>
      planType === "daily"
        ? [mealId]
        : current.includes(mealId)
          ? current.filter((selected) => selected !== mealId)
          : [...current, mealId],
    );
    setAddedToCart(false);
  };

  const handleAddToCart = () => {
    if (
      !hasSelection ||
      !canOrder ||
      deliveryAddress.trim().length < 5 ||
      !/^\d{10}$/.test(contactPhone)
    ) return;

    const mealLabels = selectedMeals
      .map((id) => TIFFIN_MEALS.find((meal) => meal.id === id)?.label)
      .filter(Boolean);
    const daySummary = activeDays
      .map((day) => {
        const dishSummary = selectedMeals
          .map((id) => menuFor(day, id)?.dish)
          .filter(Boolean)
          .join(" + ");
        return `${day}: ${dishSummary}`;
      })
      .join("; ");
    const idSuffix = `${planType}-${activeDays.join("-")}-${selectedMeals.join("-")}`
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-");
    const name =
      planType === "daily"
        ? `${provider.name} - ${mealLabels[0]} (${selectedDay})`
        : `${provider.name} - ${planType} tiffin plan`;

    dispatch(
      addItem({
        card: {
          info: {
            id: `tiffin-${provider.id}-${idSuffix}`,
            name,
            description: `${provider.cuisine} · ${daySummary}`,
            price: subtotal,
            imageId: provider.image,
            isVeg: provider.vegetarian ? 1 : 0,
            orderType: "home-tiffin",
            planType,
            selectedDays: activeDays,
            selectedMeals: mealLabels,
            providerId: provider.id,
            deliveryAddress: deliveryAddress.trim(),
            contactPhone,
            deliveryLocation: deliveryLocation?.label || deliveryAddress.trim(),
          },
        },
      }),
    );
    setAddedToCart(true);
  };

  return (
    <section className="tiffin-plan-selector" aria-labelledby="plan-heading">
      <div className="tiffin-section-heading">
        <div>
          <p className="tiffin-eyebrow">Flexible meal plans</p>
          <h2 id="plan-heading">Choose your plan</h2>
        </div>
        <p>Choose your days and meal times before adding a plan.</p>
      </div>

      <div className="tiffin-plan-options" role="radiogroup" aria-label="Meal plan">
        {PLAN_TYPES.map((plan) => (
          <label
            className={`tiffin-plan-option${planType === plan.id ? " selected" : ""}`}
            key={plan.id}
          >
            <input
              type="radio"
              name={`plan-${provider.id}`}
              value={plan.id}
              checked={planType === plan.id}
              onChange={() => changePlan(plan.id)}
            />
            <span>
              <strong>{plan.label}</strong>
              <small>{plan.detail}</small>
            </span>
          </label>
        ))}
      </div>

      {planType === "daily" ? (
        <div className="tiffin-selection-row">
          <label className="tiffin-form-field">
            Select day
            <select
              value={selectedDay}
              onChange={(event) => {
                setSelectedDay(event.target.value);
                setAddedToCart(false);
              }}
            >
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <fieldset className="tiffin-day-picker">
          <legend>Select days</legend>
          {DAYS.map((day) => (
            <label key={day}>
              <input
                type="checkbox"
                checked={selectedDays.includes(day)}
                onChange={() => toggleDay(day)}
              />
              {day.slice(0, 3)}
            </label>
          ))}
        </fieldset>
      )}

      <fieldset className="tiffin-meal-picker">
        <legend>
          {planType === "daily" ? "Choose a meal" : "Choose meal times"}
        </legend>
        <div>
          {TIFFIN_MEALS.map(({ id, label }) => {
            const available = availableMealIds.includes(id);
            return (
              <label
                className={!available ? "unavailable" : ""}
                key={id}
                title={!available ? "This provider does not serve this meal." : ""}
              >
                <input
                  type={planType === "daily" ? "radio" : "checkbox"}
                  name={`meal-${provider.id}`}
                  checked={selectedMeals.includes(id)}
                  disabled={!available}
                  onChange={() => toggleMeal(id)}
                />
                {label}
                {!available && <span>Not offered</span>}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="tiffin-plan-total">
        <div>
          <span>Plan total</span>
          <strong>{currency(subtotal / 100)}</strong>
        </div>
        <p>
          {planType === "daily"
            ? `${selectedDay} · ${mealLabelsFor(selectedMeals)}`
            : `${activeDays.length} selected day${activeDays.length === 1 ? "" : "s"} · ${selectedMeals.length} meal time${selectedMeals.length === 1 ? "" : "s"}`}
        </p>
      </div>

      <div className="tiffin-checkout-details">
        <h3>Delivery details</h3>
        <label className="tiffin-form-field">
          Delivery address
          <input
            type="text"
            value={deliveryAddress}
            onChange={(event) => setDeliveryAddress(event.target.value)}
            placeholder="House/flat, street and locality"
            minLength={5}
            required
          />
        </label>
        <label className="tiffin-form-field">
          10-digit mobile number
          <input
            type="tel"
            value={contactPhone}
            onChange={(event) =>
              setContactPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
            }
            placeholder="Enter mobile number"
            inputMode="numeric"
            required
          />
        </label>
      </div>

      <button
        className="primary-button"
        type="button"
        disabled={
          !hasSelection ||
          !canOrder ||
          deliveryAddress.trim().length < 5 ||
          !/^\d{10}$/.test(contactPhone)
        }
        onClick={handleAddToCart}
      >
        {planType === "daily" ? "Order now" : "Subscribe now"}
      </button>
      {!canOrder && (
        <p className="tiffin-order-unavailable" role="status">
          {deliveryMessage ||
            "Choose a delivery location that this provider serves before ordering."}
        </p>
      )}
      {addedToCart && (
        <p className="tiffin-cart-confirmation" role="status">
          Added to your cart. <Link to="/cart">View cart</Link>
        </p>
      )}
    </section>
  );
}

function mealLabelsFor(mealIds) {
  return mealIds
    .map((id) => TIFFIN_MEALS.find((meal) => meal.id === id)?.label)
    .filter(Boolean)
    .join(", ");
}
