import {
  formatMobileForDisplay,
  formatMobileForInput,
  isValidOtp,
  mobileDigitsFromInput,
  normalizeIndianMobile,
} from "../utils/phoneValidation";

describe("normalizeIndianMobile", () => {
  it("accepts a 10-digit number starting with 6-9", () => {
    expect(normalizeIndianMobile("9876543210")).toEqual({ ok: true, mobile: "9876543210" });
    expect(normalizeIndianMobile("6123456789")).toEqual({ ok: true, mobile: "6123456789" });
  });

  it("accepts +91 and 91 prefixes with spaces", () => {
    expect(normalizeIndianMobile("+91 98765 43210")).toEqual({ ok: true, mobile: "9876543210" });
    expect(normalizeIndianMobile("919876543210")).toEqual({ ok: true, mobile: "9876543210" });
    expect(normalizeIndianMobile("98765-43210")).toEqual({ ok: true, mobile: "9876543210" });
  });

  it("rejects numbers that do not start with 6-9", () => {
    expect(normalizeIndianMobile("5876543210").ok).toBe(false);
  });

  it("rejects letters and malformed prefixes", () => {
    expect(normalizeIndianMobile("98abc43210").ok).toBe(false);
    expect(normalizeIndianMobile("+1 9876543210").ok).toBe(false);
    expect(normalizeIndianMobile("449876543210").ok).toBe(false);
  });

  it("rejects empty or short input", () => {
    expect(normalizeIndianMobile("").ok).toBe(false);
    expect(normalizeIndianMobile("98765").ok).toBe(false);
  });
});

describe("isValidOtp", () => {
  it("accepts exactly six digits", () => {
    expect(isValidOtp("123456")).toBe(true);
  });

  it("rejects other values", () => {
    expect(isValidOtp("12345")).toBe(false);
    expect(isValidOtp("1234567")).toBe(false);
    expect(isValidOtp("12a456")).toBe(false);
  });
});

describe("formatMobileForInput / formatMobileForDisplay", () => {
  it("groups the number 5 + 5", () => {
    expect(formatMobileForInput("97790")).toBe("97790");
    expect(formatMobileForInput("977908")).toBe("97790 8");
    expect(formatMobileForInput("9779080633")).toBe("97790 80633");
    expect(formatMobileForDisplay("9779080633")).toBe("+91 97790 80633");
  });
});

describe("mobileDigitsFromInput", () => {
  it("keeps the digits typed so far", () => {
    expect(mobileDigitsFromInput("9779", "977")).toBe("9779");
    expect(mobileDigitsFromInput("97790 8", "97790")).toBe("977908");
  });

  it("ignores digits past the tenth", () => {
    expect(mobileDigitsFromInput("97790 806331", "9779080633")).toBe("9779080633");
    expect(mobileDigitsFromInput("91234 567891", "9123456789")).toBe("9123456789");
  });

  it("removes the digit before the space when the space is backspaced", () => {
    expect(mobileDigitsFromInput("977908", "977908")).toBe("97798");
  });

  it("strips a pasted +91 or 0 prefix", () => {
    expect(mobileDigitsFromInput("+91 97790 80633", "")).toBe("9779080633");
    expect(mobileDigitsFromInput("097790 80633", "")).toBe("9779080633");
  });
});
