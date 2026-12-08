import { describe, expect, it } from "vitest";
import reducer, {
  addToCart,
  changeQuantity,
  clearCart,
  makeCartKey,
  removeFromCart,
  selectCartCount,
  selectCartTotal,
  type AddToCartPayload,
} from "./cartSlice";

const payload = (o: Partial<AddToCartPayload> = {}): AddToCartPayload => ({
  productId: "p1",
  name: "Пуф",
  sizeId: "s1",
  sizeName: "Стандарт",
  colorId: "c1",
  colorName: "Тканина",
  price: 3290,
  image: null,
  ...o,
});
const empty = { items: [] };

describe("cartSlice", () => {
  it("додає новий товар з кількістю 1", () => {
    const state = reducer(empty, addToCart(payload()));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(1);
    expect(state.items[0].key).toBe(makeCartKey("p1", "s1", "c1"));
  });

  it("той самий товар+розмір+колір збільшує кількість", () => {
    let state = reducer(empty, addToCart(payload()));
    state = reducer(state, addToCart(payload()));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it("інший розмір або колір — окремий рядок", () => {
    let state = reducer(empty, addToCart(payload()));
    state = reducer(state, addToCart(payload({ sizeId: "s2", price: 3790 })));
    state = reducer(state, addToCart(payload({ colorId: "c2" })));
    expect(state.items).toHaveLength(3);
  });

  it("товар без кольору теж має ключ", () => {
    const state = reducer(empty, addToCart(payload({ colorId: null, colorName: null })));
    expect(state.items[0].key).toBe("p1:s1:none");
  });

  it("додавання не перевищує 99", () => {
    let state = reducer(empty, addToCart(payload()));
    state = reducer(state, changeQuantity({ key: state.items[0].key, quantity: 99 }));
    state = reducer(state, addToCart(payload()));
    expect(state.items[0].quantity).toBe(99);
  });

  it("видаляє рядок за ключем", () => {
    let state = reducer(empty, addToCart(payload()));
    state = reducer(state, addToCart(payload({ sizeId: "s2" })));
    state = reducer(state, removeFromCart(makeCartKey("p1", "s1", "c1")));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].sizeId).toBe("s2");
  });

  it("змінює кількість у межах 1–99", () => {
    const base = reducer(empty, addToCart(payload()));
    const key = base.items[0].key;
    expect(reducer(base, changeQuantity({ key, quantity: 5 })).items[0].quantity).toBe(5);
    expect(reducer(base, changeQuantity({ key, quantity: 0 })).items[0].quantity).toBe(1);
    expect(reducer(base, changeQuantity({ key, quantity: -3 })).items[0].quantity).toBe(1);
    expect(reducer(base, changeQuantity({ key, quantity: 500 })).items[0].quantity).toBe(99);
  });

  it("зміна кількості неіснуючого рядка нічого не ламає", () => {
    const base = reducer(empty, addToCart(payload()));
    expect(reducer(base, changeQuantity({ key: "нема", quantity: 5 }))).toEqual(base);
  });

  it("очищає кошик", () => {
    const state = reducer(reducer(empty, addToCart(payload())), clearCart());
    expect(state.items).toEqual([]);
  });

  it("selectCartCount рахує штуки, а не рядки", () => {
    let state = reducer(empty, addToCart(payload()));
    state = reducer(state, changeQuantity({ key: state.items[0].key, quantity: 3 }));
    state = reducer(state, addToCart(payload({ sizeId: "s2" })));
    expect(selectCartCount({ cart: state })).toBe(4);
  });

  it("selectCartTotal: ціна × кількість", () => {
    let state = reducer(empty, addToCart(payload({ price: 10900 })));
    state = reducer(state, addToCart(payload({ sizeId: "s2", price: 3790 })));
    state = reducer(state, changeQuantity({ key: makeCartKey("p1", "s2", "c1"), quantity: 2 }));
    expect(selectCartTotal({ cart: state })).toBe(18480);
  });

  it("selectCartTotal не дає похибок дробових чисел", () => {
    let state = reducer(empty, addToCart(payload({ price: 0.1 })));
    state = reducer(state, addToCart(payload({ sizeId: "s2", price: 0.2 })));
    expect(selectCartTotal({ cart: state })).toBe(0.3);
  });

  it("порожній кошик: кількість і сума дорівнюють 0", () => {
    expect(selectCartCount({ cart: empty })).toBe(0);
    expect(selectCartTotal({ cart: empty })).toBe(0);
  });
});
