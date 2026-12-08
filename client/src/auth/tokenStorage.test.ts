import { describe, expect, it } from "vitest";
import {
  clearSession, getAccessToken, getRefreshToken, getTokenExpiry, getUser, isTokenExpired, saveSession, setTokens,
} from "./tokenStorage";

// Робимо справжній за формою JWT: header.payload.signature (підпис нас не цікавить)
const makeJwt = (payload: object) => `h.${btoa(JSON.stringify(payload))}.s`;
const user = { id: "1", name: "Pavlo", email: "p@x.com", role: "ADMIN" };

describe("tokenStorage", () => {
  it("без сесії все порожнє", () => {
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(getUser()).toBeNull();
  });

  it("saveSession зберігає обидва токени і користувача", () => {
    saveSession("acc", "ref", user);
    expect(getAccessToken()).toBe("acc");
    expect(getRefreshToken()).toBe("ref");
    expect(getUser()).toEqual(user);
  });

  it("setTokens оновлює токени, не чіпаючи користувача", () => {
    saveSession("acc", "ref", user);
    setTokens("acc2", "ref2");
    expect(getAccessToken()).toBe("acc2");
    expect(getRefreshToken()).toBe("ref2");
    expect(getUser()).toEqual(user);
  });

  it("clearSession прибирає ВСЕ, включно з refreshToken", () => {
    saveSession("acc", "ref", user);
    clearSession();
    expect(getAccessToken()).toBeNull();
    expect(getRefreshToken()).toBeNull();
    expect(getUser()).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("пошкоджений user у localStorage -> null без помилки", () => {
    localStorage.setItem("user", "{не json");
    expect(getUser()).toBeNull();
  });

  it("user неправильної форми -> null", () => {
    localStorage.setItem("user", JSON.stringify({ id: 1 }));
    expect(getUser()).toBeNull();
    localStorage.setItem("user", "42");
    expect(getUser()).toBeNull();
  });

  it("getTokenExpiry читає exp у мілісекундах", () => {
    expect(getTokenExpiry(makeJwt({ exp: 2000 }))).toBe(2_000_000);
  });

  it("getTokenExpiry для сміття повертає null", () => {
    expect(getTokenExpiry("abc")).toBeNull();
    expect(getTokenExpiry("a.!!!.c")).toBeNull();
    expect(getTokenExpiry(makeJwt({ id: 1 }))).toBeNull();
  });

  it("isTokenExpired порівнює exp з поточним часом", () => {
    const token = makeJwt({ exp: 1000 });
    expect(isTokenExpired(token, 999_000)).toBe(false);
    expect(isTokenExpired(token, 1_000_000)).toBe(true);
    expect(isTokenExpired(token, 5_000_000)).toBe(true);
  });

  it("токен без exp не вважається простроченим", () => {
    expect(isTokenExpired(makeJwt({ id: 1 }))).toBe(false);
  });
});
