import { parseAddressComponents } from "../googleMaps";

const component = (long_name: string, ...types: string[]) => ({ long_name, short_name: long_name, types });

describe("parseAddressComponents", () => {
  it("reads area, neighbourhood, city, state and PIN from a Pune result", () => {
    expect(
      parseAddressComponents(
        [
          component("Surya Residency", "premise"),
          component("Chidoba Nagar", "sublocality_level_2", "sublocality", "political"),
          component("Baner", "sublocality_level_1", "sublocality", "political"),
          component("Pune", "locality", "political"),
          component("Pune", "administrative_area_level_3", "political"),
          component("Maharashtra", "administrative_area_level_1", "political"),
          component("India", "country", "political"),
          component("411057", "postal_code"),
        ],
        "Surya Residency, Chidoba Nagar, Baner, Pune, Maharashtra 411057, India",
      ),
    ).toEqual({
      area: "Chidoba Nagar",
      locality: "Baner",
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411057",
      formatted: "Surya Residency, Chidoba Nagar, Baner, Pune, Maharashtra 411057, India",
    });
  });

  it("falls back to the neighbourhood when there is no smaller area", () => {
    expect(
      parseAddressComponents([
        component("Baner", "sublocality_level_1", "sublocality"),
        component("Pune", "locality"),
        component("Maharashtra", "administrative_area_level_1"),
      ]),
    ).toMatchObject({ area: "Baner", locality: undefined, city: "Pune" });
  });
});
