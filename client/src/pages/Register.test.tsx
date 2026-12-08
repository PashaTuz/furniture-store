import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Register from "./Register";
import api from "../api/axios";
import { renderWithProviders } from "../test/utils";

vi.mock("../api/axios", () => ({ default: { post: vi.fn() } }));
const post = vi.mocked(api.post);

// Помилка, схожа на AxiosError: справжній Error з відповіддю сервера
// Повертаємо «thenable», який відхиляється лише коли його await-ять: так vitest не бачить зайвого необробленого rejection
const rejecting = (error: unknown) => ({ then: (_ok: unknown, fail: (e: unknown) => void) => fail(error) }) as unknown as Promise<never>;
const serverError = (error: string) => Object.assign(new Error("Request failed"), { response: { data: { error } } });

async function fill(values: { name?: string; email?: string; password?: string; confirm?: string }) {
  if (values.name) await userEvent.type(screen.getByPlaceholderText("Ваше ім'я"), values.name);
  if (values.email) await userEvent.type(screen.getByPlaceholderText("Email"), values.email);
  if (values.password) await userEvent.type(screen.getByPlaceholderText("Пароль"), values.password);
  if (values.confirm) await userEvent.type(screen.getByPlaceholderText("Повторіть пароль"), values.confirm);
  await userEvent.click(screen.getByRole("button", { name: "Зареєструватися" }));
}

describe("Register", () => {

  it("порожня форма показує помилки і не йде на сервер", async () => {
    renderWithProviders(<Register />);
    await fill({});
    expect(await screen.findByText("Ім'я має містити щонайменше 2 символи")).toBeInTheDocument();
    expect(screen.getByText("Введіть email")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("різні паролі показують помилку біля підтвердження", async () => {
    renderWithProviders(<Register />);
    await fill({ name: "Павло", email: "a@b.com", password: "password1", confirm: "password2" });
    expect(await screen.findByText("Паролі не збігаються")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("на сервер іде лише name, email, password", async () => {
    post.mockResolvedValue({ data: {} });
    renderWithProviders(<Register />);
    await fill({ name: "Павло", email: "a@b.com", password: "password1", confirm: "password1" });
    await screen.findByRole("status");
    expect(post).toHaveBeenCalledWith("/auth/register", { name: "Павло", email: "a@b.com", password: "password1" });
  });

  it("показує помилку сервера (email зайнятий)", async () => {
    post.mockImplementation(() => rejecting(serverError("Користувач з таким email вже існує")));
    renderWithProviders(<Register />);
    await fill({ name: "Павло", email: "a@b.com", password: "password1", confirm: "password1" });
    expect(await screen.findByText("Користувач з таким email вже існує")).toBeInTheDocument();
  });
});
