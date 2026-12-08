import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { store } from "../store/store";
import OrderSuccess from "./OrderSuccess";
import api from "../api/axios";
import type { Order } from "../api/orders";

vi.mock("../api/axios", () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(api.get);

const order: Order = {
  id: 42, userId: "u1", status: "PENDING", total: 18480, createdAt: "2026-12-08T12:00:00Z",
  shippingAddress: "Варшава, вул. Квіткова 12; тел.: +48600123456",
  items: [
    { id: 1, orderId: 42, productId: "p1", sizeId: "s1", quantity: 1, price: 10900 },
    { id: 2, orderId: 42, productId: "p2", sizeId: "s2", quantity: 2, price: 3790 },
  ],
};

const tree = (
  <Routes>
    <Route path="/order-success/:id" element={<OrderSuccess />} />
  </Routes>
);

// MemoryRouter зі state: передаємо замовлення так, як це робить Checkout
const renderWithState = (state?: unknown, path = "/order-success/42") =>
  render(
    <Provider store={store}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <MemoryRouter initialEntries={[{ pathname: path, state }]}>{tree}</MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  );

describe("OrderSuccess", () => {
  it("показує дані замовлення зі state без запиту до сервера", () => {
    get.mockReset();
    renderWithState({ order });
    expect(screen.getByText("Дякуємо за замовлення!")).toBeInTheDocument();
    expect(screen.getByText("№42")).toBeInTheDocument();
    expect(screen.getByText("Очікує обробки")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument(); // кількість штук: 1 + 2
    expect(screen.getByText(/Квіткова 12/)).toBeInTheDocument();
    expect(screen.getByText(/18\s480 грн/)).toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
  });

  it("після перезавантаження (без state) знаходить замовлення у «Моїх замовленнях»", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [{ ...order, id: 7 }, order] });
    renderWithState(undefined);
    expect(await screen.findByText("№42")).toBeInTheDocument();
    expect(get).toHaveBeenCalledWith("/orders/my-orders");
  });

  it("чужий або неіснуючий номер -> «Замовлення не знайдено»", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [{ ...order, id: 7 }] });
    renderWithState(undefined);
    expect(await screen.findByText("Замовлення не знайдено")).toBeInTheDocument();
  });

  it("state з іншим номером ігнорується (не показуємо чуже замовлення)", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [] });
    renderWithState({ order: { ...order, id: 99 } });
    expect(await screen.findByText("Замовлення не знайдено")).toBeInTheDocument();
  });

  it("помилка завантаження списку -> «Замовлення не знайдено»", async () => {
    get.mockReset();
    get.mockImplementation(() => ({ then: (_ok: unknown, fail: (e: unknown) => void) => fail(new Error("500")) }) as unknown as Promise<never>);
    renderWithState(undefined);
    expect(await screen.findByText("Замовлення не знайдено")).toBeInTheDocument();
  });

  it("є посилання на профіль і каталог", () => {
    renderWithState({ order });
    expect(screen.getByRole("link", { name: "Мої замовлення" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("link", { name: "Продовжити покупки" })).toHaveAttribute("href", "/catalog");
  });

  it("невідомий статус показується як є", () => {
    renderWithState({ order: { ...order, status: "WEIRD" } });
    expect(screen.getByText("WEIRD")).toBeInTheDocument();
  });
});
