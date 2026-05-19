(function () {
  const CARBON_FACTORS_KG_CO2E_PER_KG = Object.freeze({
    recyclable: 1.2,
    organic: 0.35,
    electronic: 2.5,
    hazardous: 0.1,
    mixed: 0.25,
    general: 0.25,
  });

  const SIZE_WEIGHT_ESTIMATES_KG = Object.freeze({
    small: 5,
    medium: 15,
    large: 30,
  });

  const roundOne = (value) => Math.round(Number(value || 0) * 10) / 10;

  function normalizeWasteType(pickup = {}) {
    const directType = String(pickup.wasteType || pickup.type || "").toLowerCase();
    if (CARBON_FACTORS_KG_CO2E_PER_KG[directType]) return directType;

    const details = String(pickup.wasteDetails || pickup.details || "").toLowerCase();
    if (details.includes("organic")) return "organic";
    if (details.includes("electronic") || details.includes("e-waste")) return "electronic";
    if (details.includes("hazard")) return "hazardous";
    if (details.includes("recycl")) return "recyclable";
    if (details.includes("mixed")) return "mixed";
    return "general";
  }

  function getPickupWeightKg(pickup = {}) {
    const numericWeight = Number(pickup.estimatedWeight ?? pickup.weight);
    if (Number.isFinite(numericWeight) && numericWeight > 0) return numericWeight;

    const size = String(pickup.estimatedSize || "").toLowerCase();
    return SIZE_WEIGHT_ESTIMATES_KG[size] || 0;
  }

  function calculatePickupCarbonSavingsKg(pickup = {}, options = {}) {
    const completedOnly = options.completedOnly !== false;
    if (completedOnly && pickup.status && pickup.status !== "completed") return 0;

    const type = normalizeWasteType(pickup);
    const weightKg = getPickupWeightKg(pickup);
    const factor = CARBON_FACTORS_KG_CO2E_PER_KG[type] || CARBON_FACTORS_KG_CO2E_PER_KG.general;
    return roundOne(weightKg * factor);
  }

  function summarizePickups(pickups = []) {
    const completedPickups = pickups.filter((pickup) => pickup.status === "completed");
    const completedWeightKg = completedPickups.reduce((total, pickup) => total + getPickupWeightKg(pickup), 0);
    const co2SavedKg = completedPickups.reduce((total, pickup) => total + calculatePickupCarbonSavingsKg(pickup), 0);

    return {
      completedPickups: completedPickups.length,
      completedWeightKg: roundOne(completedWeightKg),
      co2SavedKg: roundOne(co2SavedKg),
    };
  }

  function formatKg(value) {
    const numericValue = Number(value || 0);
    return numericValue >= 1000
      ? `${(numericValue / 1000).toFixed(1)}T`
      : `${numericValue.toFixed(1)}kg`;
  }

  window.GarbigoCarbon = {
    factors: CARBON_FACTORS_KG_CO2E_PER_KG,
    sizeWeightEstimates: SIZE_WEIGHT_ESTIMATES_KG,
    normalizeWasteType,
    getPickupWeightKg,
    calculatePickupCarbonSavingsKg,
    summarizePickups,
    formatKg,
  };
})();
