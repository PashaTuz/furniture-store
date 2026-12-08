import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

const messages = (result: { success: boolean; error?: { issues: { message: string }[] } }) =>
  result.success ? [] : result.error!.issues.map((i) => i.message);

describe("loginSchema", () => {
  it("приймає правильні дані", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "x" }).success).toBe(true);
  });
  it("обрізає пробіли в email", () => {
    const r = loginSchema.safeParse({ email: "  a@b.com  ", password: "x" });
    expect(r.success && r.data.email).toBe("a@b.com");
  });
  it("порожні поля -> обов'язкові", () => {
    const m = messages(loginSchema.safeParse({ email: "", password: "" }));
    expect(m).toContain("Введіть email");
    expect(m).toContain("Введіть пароль");
  });
  it("некоректний email", () => {
    expect(messages(loginSchema.safeParse({ email: "abc", password: "x" }))).toContain("Некоректний email");
  });
});

describe("registerSchema", () => {
  const valid = { name: "Павло", email: "a@b.com", password: "password1", confirmPassword: "password1" };
  it("приймає правильні дані", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });
  it("коротке ім'я", () => {
    expect(messages(registerSchema.safeParse({ ...valid, name: "П" }))).toContain("Ім'я має містити щонайменше 2 символи");
  });
  it("пароль коротший за 8 символів", () => {
    const m = messages(registerSchema.safeParse({ ...valid, password: "abc1", confirmPassword: "abc1" }));
    expect(m).toContain("Пароль має містити щонайменше 8 символів");
  });
  it("пароль без цифри", () => {
    const m = messages(registerSchema.safeParse({ ...valid, password: "password", confirmPassword: "password" }));
    expect(m).toContain("Додайте хоча б одну цифру");
  });
  it("пароль без літери", () => {
    const m = messages(registerSchema.safeParse({ ...valid, password: "12345678", confirmPassword: "12345678" }));
    expect(m).toContain("Додайте хоча б одну літеру");
  });
  it("кирилична літера в паролі зараховується", () => {
    expect(registerSchema.safeParse({ ...valid, password: "пароль123", confirmPassword: "пароль123" }).success).toBe(true);
  });
  it("паролі не збігаються -> помилка біля confirmPassword", () => {
    const r = registerSchema.safeParse({ ...valid, confirmPassword: "інший1234" });
    expect(r.success).toBe(false);
    expect(!r.success && r.error.issues.find((i) => i.message === "Паролі не збігаються")?.path).toEqual(["confirmPassword"]);
  });
});
