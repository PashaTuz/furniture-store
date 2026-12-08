import { describe, expect, it } from "vitest";
import { checkoutSchema, normalizePhone } from "./checkout";

const valid = { city: "Варшава", address: "вул. Квіткова 12", phone: "+48 600 123 456", comment: "" };
const messages = (input: object) => {
  const r = checkoutSchema.safeParse(input);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe("normalizePhone", () => {
  it("прибирає пробіли, дужки і дефіси, лишає + на початку", () => {
    expect(normalizePhone("+48 (600) 123-456")).toBe("+48600123456");
  });
  it("номер без плюса лишається без плюса", () => {
    expect(normalizePhone("600 123 456")).toBe("600123456");
  });
  it("плюс не на початку відкидається", () => {
    expect(normalizePhone("48+600")).toBe("48600");
  });
});

describe("checkoutSchema", () => {
  it("приймає правильні дані і нормалізує телефон", () => {
    const r = checkoutSchema.safeParse(valid);
    expect(r.success && r.data.phone).toBe("+48600123456");
  });
  it("українські та польські номери проходять", () => {
    for (const phone of ["+380 50 123 45 67", "+48600123456", "600123456", "(050) 123-45-67"]) {
      expect(checkoutSchema.safeParse({ ...valid, phone }).success, phone).toBe(true);
    }
  });
  it("порожні поля -> обов'язкові", () => {
    const m = messages({ city: "", address: "", phone: "" });
    expect(m).toContain("Вкажіть місто");
    expect(m).toContain("Вкажіть вулицю та номер будинку (щонайменше 5 символів)");
    expect(m).toContain("Вкажіть номер телефону");
  });
  it("занадто коротка адреса", () => {
    expect(messages({ ...valid, address: "вул" })).toContain("Вкажіть вулицю та номер будинку (щонайменше 5 символів)");
  });
  it("телефон з літерами відхиляється", () => {
    expect(messages({ ...valid, phone: "600abc123" })).toContain("Номер може містити лише цифри, пробіли, дужки, «-» та «+» на початку");
  });
  it("занадто короткий і занадто довгий телефон", () => {
    expect(messages({ ...valid, phone: "12345" })).toContain("Номер має містити від 9 до 15 цифр");
    expect(messages({ ...valid, phone: "1234567890123456" })).toContain("Номер має містити від 9 до 15 цифр");
  });
  it("межі: 9 і 15 цифр проходять", () => {
    expect(checkoutSchema.safeParse({ ...valid, phone: "123456789" }).success).toBe(true);
    expect(checkoutSchema.safeParse({ ...valid, phone: "123456789012345" }).success).toBe(true);
  });
  it("коментар необов'язковий, але обмежений 300 символами", () => {
    expect(checkoutSchema.safeParse({ city: "Київ", address: "вул. Хрещатик 1", phone: "600123456" }).success).toBe(true);
    expect(messages({ ...valid, comment: "а".repeat(301) })).toContain("Коментар надто довгий (до 300 символів)");
  });
  it("пробіли по краях обрізаються", () => {
    const r = checkoutSchema.safeParse({ ...valid, city: "  Київ  " });
    expect(r.success && r.data.city).toBe("Київ");
  });
});
