import { discountPercentOff, formatCartTotal, formatRupees } from "../utils/cartPricing";

describe("cart price text", () => {
  it("drops .00 from whole rupees but keeps paise", () => {
    expect(formatRupees(206)).toBe("₹206");
    expect(formatRupees(44.5)).toBe("₹44.50");
    expect(formatCartTotal(1499)).toBe("₹1499");
  });

  it("rounds the discount to a whole percent of the MRP", () => {
    expect(discountPercentOff(68, 60)).toBe(12);
    expect(discountPercentOff(175, 149)).toBe(15);
  });

  it("has no discount without a lower sale price", () => {
    expect(discountPercentOff(50, 50)).toBe(0);
    expect(discountPercentOff(50, 55)).toBe(0);
    expect(discountPercentOff(0, 0)).toBe(0);
  });
});
