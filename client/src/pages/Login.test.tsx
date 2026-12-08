import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "./Login";
import api from "../api/axios";
import { renderWithProviders } from "../test/utils";

vi.mock("../api/axios", () => ({ default: { post: vi.fn() } }));
const post = vi.mocked(api.post);

// Помилка, схожа на AxiosError: справжній Error з відповіддю сервера
// Повертаємо «thenable», який відхиляється лише коли його await-ять: так vitest не бачить зайвого необробленого rejection
const rejecting = (error: unknown) => ({ then: (_ok: unknown, fail: (e: unknown) => void) => fail(error) }) as unknown as Promise<never>;
const serverError = (error: string) => Object.assign(new Error("Request failed"), { response: { data: { error } } });

describe("Login", () => {
  beforeEach(() => {
    post.mockReset();
    // window.location.reload у jsdom не реалізований — підміняємо
    Object.defineProperty(window, "location", { value: { ...window.location, reload: vi.fn() }, writable: true });
  });

  it("порожня форма показує помилки і не йде на сервер", async () => {
    renderWithProviders(<Login />);
    await userEvent.click(screen.getByRole("button", { name: "Увійти" }));
    expect(await screen.findByText("Введіть email")).toBeInTheDocument();
    expect(screen.getByText("Введіть пароль")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("некоректний email не проходить", async () => {
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByPlaceholderText("Email"), "abc");
    await userEvent.type(screen.getByPlaceholderText("Пароль"), "x");
    await userEvent.click(screen.getByRole("button", { name: "Увійти" }));
    expect(await screen.findByText("Некоректний email")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("показує помилку сервера і не зберігає токен", async () => {
    post.mockImplementation(() => rejecting(serverError("Невірний email або пароль")));
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByPlaceholderText("Email"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("Пароль"), "bad");
    await userEvent.click(screen.getByRole("button", { name: "Увійти" }));
    expect(await screen.findByText("Невірний email або пароль")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });

  it("успішний вхід зберігає токени і користувача", async () => {
    post.mockResolvedValue({ data: { accessToken: "acc", refreshToken: "ref", user: { id: "1", name: "Pavlo" } } });
    renderWithProviders(<Login />);
    await userEvent.type(screen.getByPlaceholderText("Email"), "a@b.com");
    await userEvent.type(screen.getByPlaceholderText("Пароль"), "secret");
    await userEvent.click(screen.getByRole("button", { name: "Увійти" }));
    await waitFor(() => expect(localStorage.getItem("token")).toBe("acc"));
    expect(localStorage.getItem("refreshToken")).toBe("ref");
    expect(post).toHaveBeenCalledWith("/auth/login", { email: "a@b.com", password: "secret" });
  });
});
