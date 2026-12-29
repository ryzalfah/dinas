export const VEHICLE_OPTIONS = [
  { value: "motor", label: "Motor", defaultPrice: 5000 },
  { value: "mobil", label: "Mobil", defaultPrice: 10000 },
  { value: "bus", label: "Bus", defaultPrice: 25000 },
  { value: "sepeda", label: "Sepeda", defaultPrice: 3000 },
];

export function getVehiclePrices(vehiclePrices) {
  const savedPrices = Array.isArray(vehiclePrices) ? vehiclePrices : [];

  return [
    { value: "none", label: "Tidak membawa kendaraan", price: 0 },
    ...VEHICLE_OPTIONS.map((option) => {
      const savedPrice = savedPrices.find((item) => item?.value === option.value)?.price;
      const price = Number.isSafeInteger(savedPrice) && savedPrice >= 0
        ? savedPrice
        : option.defaultPrice;
      return {
        value: option.value,
        label: `${option.label} - Rp ${price.toLocaleString("id-ID")}`,
        price,
      };
    }),
  ];
}
