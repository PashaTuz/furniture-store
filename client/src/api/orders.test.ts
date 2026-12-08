import { describe, expect, it, vi } from "vitest";
import api from "./axios";
import { buildOrderPayload, buildShippingAddress, createOrder, getOrderErrorMessage } from "./orders";
import { sampleItem } from "../test/utils";

vi.mock("./axios", () => ({ default: { post: vi.fn() } }));

const details = { city: "Варшава", address: "вул. Квіткова 12, кв. 5", phone: "+48600123456", comment: "" };

describe("buildShippingAddress", () => {
  it("збирає місто, адресу і телефон в один рядок", () => {
    expect(buildShippingAddress(details)).toBe("Варшава, вул. Квіткова 12, кв. 5; тел.: +48600123456");
  });
  it("додає коментар, якщо він є", () => {
    expect(buildShippingAddress({ ...details, comment: "Після 18:00" })).toContain("; коментар: Після 18:00");
  });
  it("результат проходить серверну вимогу: щонайменше 5 символів", () => {
    expect(buildShippingAddress(details).length).toBeGreaterThanOrEqual(5);
  });
});

describe("buildOrderPayload", () => {
  it("відправляє лише productId, sizeId і quantity (без цін і назв)", () => {
    const items = [sampleItem({ quantity: 2 }), sampleItem({ key: "p2:s2:none", productId: "p2", sizeId: "s2", price: 3790 })];
    const payload = buildOrderPayload(items, details);
    expect(payload.items).toEqual([
      { productId: "p1", sizeId: "s1", quantity: 2 },
      { productId: "p2", sizeId: "s2", quantity: 1 },
    ]);
    expect(JSON.stringify(payload)).not.toContain("price");
  });
});

describe("createOrder", () => {
  it("робить POST /orders і повертає замовлення з відповіді", async () => {
    const order = { id: 7, total: 10900 };
    vi.mocked(api.post).mockResolvedValue({ data: order });
    const payload = buildOrderPayload([sampleItem()], details);
    await expect(createOrder(payload)).resolves.toEqual(order);
    expect(api.post).toHaveBeenCalledWith("/orders", payload);
  });
});

describe("getOrderErrorMessage", () => {
  it("немає відповіді -> проблема зі зв'язком", () => {
    expect(getOrderErrorMessage(new Error("Network Error"))).toContain("Немає зв'язку");
  });
  it("401 -> сесія закінчилась", () => {
    expect(getOrderErrorMessage({ response: { status: 401, data: {} } })).toContain("Сесія закінчилась");
  });
  it("404 -> товарів уже немає", () => {
    expect(getOrderErrorMessage({ response: { status: 404, data: { error: "Розмір x не знайдено" } } })).toContain("немає в наявності");
  });
  it("інша помилка показує текст сервера", () => {
    expect(getOrderErrorMessage({ response: { status: 400, data: { error: "Адреса доставки занадто коротка" } } })).toBe("Адреса доставки занадто коротка");
  });
  it("без тексту від сервера -> загальне повідомлення", () => {
    expect(getOrderErrorMessage({ response: { status: 500, data: {} } })).toContain("Не вдалося оформити");
  });
});
