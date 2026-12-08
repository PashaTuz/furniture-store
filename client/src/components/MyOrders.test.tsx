import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MyOrders from "./MyOrders";
import { formatOrderDate } from "../utils/formatOrderDate";
import api from "../api/axios";
import { renderWithProviders } from "../test/utils";
import type { MyOrder } from "../api/orders";

vi.mock("../api/axios", () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(api.get);

const order = (o: Partial<MyOrder> = {}): MyOrder => ({
  id: 42, userId: "u1", status: "PENDING", total: 18480, createdAt: "2026-12-08T12:00:00Z",
  shippingAddress: "Варшава, вул. Квіткова 12; тел.: +48600123456",
  items: [
    { id: 1, orderId: 42, productId: "p1", sizeId: "s1", quantity: 1, price: 10900, product: { id: "p1", name: "Стіл 'Rodos light'" } },
    { id: 2, orderId: 42, productId: "p2", sizeId: "s2", quantity: 2, price: 3790, product: { id: "p2", name: "Пуф" } },
  ],
  ...o,
});
const rejecting = (e: unknown) => ({ then: (_ok: unknown, fail: (x: unknown) => void) => fail(e) }) as unknown as Promise<never>;
const norm = (el: HTMLElement) => el.textContent?.replace(/\s/g, " ");

describe("formatOrderDate", () => {
  it("форматує дату по-українськи", () => {
    expect(formatOrderDate("2026-12-08T12:00:00Z")).toBe("8 грудня 2026 р.");
  });
  it("пошкоджена дата -> порожній рядок", () => {
    expect(formatOrderDate("не дата")).toBe("");
  });
});

describe("MyOrders", () => {
  it("під час завантаження показує скелетон", () => {
    get.mockReset();
    get.mockImplementation(() => new Promise(() => {}));
    renderWithProviders(<MyOrders />);
    expect(screen.getByRole("status", { name: "Завантаження замовлень" })).toBeInTheDocument();
  });

  it("показує замовлення: номер, статус, товари, адресу і суму", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [order()] });
    renderWithProviders(<MyOrders />);
    expect(await screen.findByText("Замовлення №42")).toBeInTheDocument();
    expect(screen.getByText("Очікує обробки")).toBeInTheDocument();
    expect(screen.getByText(/Rodos light/)).toBeInTheDocument();
    expect(screen.getByText(/Пуф/)).toBeInTheDocument();
    expect(screen.getByText(/Квіткова 12/)).toBeInTheDocument();
    expect(norm(screen.getByText("Разом").parentElement!)).toContain("18 480 грн");
    expect(get).toHaveBeenCalledWith("/orders/my-orders");
  });

  it("рахує суму рядка як ціна × кількість", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [order()] });
    renderWithProviders(<MyOrders />);
    await screen.findByText("Замовлення №42");
    expect(screen.getByText(/7\s580 грн/)).toBeInTheDocument(); // 2 × 3 790
  });

  it("кілька замовлень лишаються в порядку, який дав сервер", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [order({ id: 9 }), order({ id: 3 })] });
    renderWithProviders(<MyOrders />);
    const titles = (await screen.findAllByText(/Замовлення №/)).map((e) => e.textContent);
    expect(titles).toEqual(["Замовлення №9", "Замовлення №3"]);
  });

  it("різні статуси мають свої підписи", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [order({ id: 1, status: "PAID" }), order({ id: 2, status: "SHIPPED" }), order({ id: 3, status: "DELIVERED" }), order({ id: 4, status: "CANCELED" })] });
    renderWithProviders(<MyOrders />);
    for (const label of ["Оплачено", "Відправлено", "Доставлено", "Скасовано"]) {
      expect(await screen.findByText(label)).toBeInTheDocument();
    }
  });

  it("позиція без даних про товар показується як «Товар»", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [order({ items: [{ id: 1, orderId: 42, productId: "p1", sizeId: "s1", quantity: 1, price: 100 }] })] });
    renderWithProviders(<MyOrders />);
    expect(await screen.findByText(/^Товар/)).toBeInTheDocument();
  });

  it("порожній список -> повідомлення і посилання в каталог", async () => {
    get.mockReset();
    get.mockResolvedValue({ data: [] });
    renderWithProviders(<MyOrders />);
    expect(await screen.findByText("У вас ще немає замовлень.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Перейти до каталогу/ })).toHaveAttribute("href", "/catalog");
  });

  it("помилка -> повідомлення, а «Спробувати ще раз» повторює запит", async () => {
    get.mockReset();
    get.mockImplementationOnce(() => rejecting(new Error("500")));
    get.mockResolvedValueOnce({ data: [order()] });
    renderWithProviders(<MyOrders />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Не вдалося завантажити замовлення");
    await userEvent.click(screen.getByRole("button", { name: "Спробувати ще раз" }));
    expect(await screen.findByText("Замовлення №42")).toBeInTheDocument();
    expect(get).toHaveBeenCalledTimes(2);
  });
});
