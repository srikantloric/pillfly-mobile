import {
  composeAddressLine2,
  emptyAddressForm,
  receiverInitials,
  splitAddressLine2,
  toAddressInput,
  validateAddressForm,
} from "../utils/addressForm";

describe("second address line", () => {
  it("puts the floor before the area", () => {
    expect(composeAddressLine2("2", "Chidoba Nagar, Baner")).toBe("Floor 2, Chidoba Nagar, Baner");
    expect(composeAddressLine2("Ground floor", "Baner")).toBe("Ground floor, Baner");
    expect(composeAddressLine2("", "Baner")).toBe("Baner");
    expect(composeAddressLine2("3", "")).toBe("Floor 3");
  });

  it("splits a saved line back into floor and area", () => {
    expect(splitAddressLine2("Floor 2, Chidoba Nagar, Baner")).toEqual({
      floor: "2",
      area: "Chidoba Nagar, Baner",
    });
    expect(splitAddressLine2("Ground floor, Baner")).toEqual({ floor: "Ground floor", area: "Baner" });
    expect(splitAddressLine2("Chidoba Nagar, Baner")).toEqual({ floor: "", area: "Chidoba Nagar, Baner" });
    expect(splitAddressLine2(undefined)).toEqual({ floor: "", area: "" });
  });
});

describe("address form", () => {
  const filled = {
    ...emptyAddressForm(),
    recipientName: "Rahul Sharma",
    phoneNumber: "79790 80633",
    addressLine1: "Flat 12, Surya Residency",
    floor: "2",
    area: "Chidoba Nagar, Baner",
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411057",
  };

  it("accepts a complete address and builds the API input", () => {
    expect(validateAddressForm(filled)).toEqual({});
    expect(toAddressInput(filled)).toMatchObject({
      addressLine1: "Flat 12, Surya Residency",
      addressLine2: "Floor 2, Chidoba Nagar, Baner",
      postalCode: "411057",
      phoneNumber: "7979080633",
    });
  });

  it("asks for the house, PIN and receiver", () => {
    const errors = validateAddressForm(emptyAddressForm());
    expect(Object.keys(errors).sort()).toEqual(
      ["addressLine1", "city", "phoneNumber", "postalCode", "recipientName", "state"].sort(),
    );
  });

  it("makes receiver initials", () => {
    expect(receiverInitials("Rahul Sharma", "")).toBe("RS");
    expect(receiverInitials("", "7979080633")).toBe("33");
  });
});
