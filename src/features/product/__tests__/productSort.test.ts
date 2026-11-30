import type { MedicineProduct } from "../types/product";
import { productSortLabel, sortProducts } from "../utils/productSort";

const medicine = (id: string, mrp: number, sellingPrice: number): MedicineProduct => ({
  id,
  productType: "MEDICINE",
  title: id,
  slug: id,
  tax: { hsnCode: "3004", sGstRate: 0, cGstRate: 0 },
  status: "ACTIVE",
  createdAt: "2026-01-15T10:00:00.000Z",
  updatedAt: "2026-01-15T10:00:00.000Z",
  mrp,
  discount: 0,
  sellingPrice,
  stock: 25,
  inStock: true,
  images: [],
  sku: `${id}-sku`,
  isPrescriptionRequired: false,
  medicineDetails: {
    manufacturer: "",
    dosageForm: "TABLET",
    unit: "STRIP",
    packSize: "10",
    batches: [],
    saltComposition: "",
    uses: "",
    therapy: "",
    sideEffects: "",
    warnings: "",
  },
});

const ids = (products: { id: string }[]) => products.map((product) => product.id);

describe("sortProducts", () => {
  // a: ₹40 of ₹50 (20% off), b: ₹20 of ₹20, c: ₹30 of ₹60 (50% off), d: ₹20 of ₹25 (20% off)
  const products = [
    medicine("a", 50, 40),
    medicine("b", 20, 20),
    medicine("c", 60, 30),
    medicine("d", 25, 20),
  ];

  it("keeps the catalog order for relevance", () => {
    expect(ids(sortProducts(products, "relevance"))).toEqual(["a", "b", "c", "d"]);
  });

  it("sorts by selling price, keeping catalog order for ties", () => {
    expect(ids(sortProducts(products, "price-asc"))).toEqual(["b", "d", "c", "a"]);
    expect(ids(sortProducts(products, "price-desc"))).toEqual(["a", "c", "b", "d"]);
  });

  it("puts the biggest percentage off first", () => {
    expect(ids(sortProducts(products, "discount"))).toEqual(["c", "a", "d", "b"]);
  });

  it("does not change the list it was given", () => {
    sortProducts(products, "price-asc");
    expect(ids(products)).toEqual(["a", "b", "c", "d"]);
  });

  it("names each option", () => {
    expect(productSortLabel("price-asc")).toBe("Price: low to high");
    expect(productSortLabel("relevance")).toBe("Relevance");
  });
});
