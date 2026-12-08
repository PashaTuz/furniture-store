import { describe, expect, it } from "vitest";
import reducer, { clearShippingDetails, setShippingDetails } from "./checkoutSlice";

const details = { city: "Київ", address: "вул. Хрещатик 1", phone: "+380501234567", comment: "" };

describe("checkoutSlice", () => {
  it("початково даних доставки немає", () => {
    expect(reducer(undefined, { type: "init" }).details).toBeNull();
  });
  it("зберігає дані доставки", () => {
    expect(reducer({ details: null }, setShippingDetails(details)).details).toEqual(details);
  });
  it("скидає дані доставки", () => {
    expect(reducer({ details }, clearShippingDetails()).details).toBeNull();
  });
});
