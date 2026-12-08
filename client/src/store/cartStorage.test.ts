import { describe, expect, it, vi } from "vitest";
import { loadCartItems, saveCartItems } from "./cartStorage";
import { sampleItem } from "../test/utils";

describe("cartStorage", () => {
  it("порожній localStorage -> порожній кошик", () => {
    expect(loadCartItems()).toEqual([]);
  });

  it("зберігає і читає кошик", () => {
    const items = [sampleItem(), sampleItem({ key: "p2:s1:none", productId: "p2", quantity: 3 })];
    saveCartItems(items);
    expect(loadCartItems()).toEqual(items);
  });

  it("пошкоджений JSON -> порожній кошик без помилки", () => {
    localStorage.setItem("cart", "{не json");
    expect(loadCartItems()).toEqual([]);
  });

  it("не масив -> порожній кошик", () => {
    localStorage.setItem("cart", JSON.stringify({ a: 1 }));
    expect(loadCartItems()).toEqual([]);
  });

  it("відкидає рядки неправильної форми, а правильні лишає", () => {
    const good = sampleItem();
    localStorage.setItem(
      "cart",
      JSON.stringify([good, { key: "x" }, null, "рядок", sampleItem({ quantity: 0 }), sampleItem({ quantity: 1.5 })]),
    );
    expect(loadCartItems()).toEqual([good]);
  });

  it("помилка запису (переповнений localStorage) не ламає застосунок", () => {
    const spy = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() => saveCartItems([sampleItem()])).not.toThrow();
    spy.mockRestore();
  });
});
