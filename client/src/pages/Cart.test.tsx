import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Cart from "./Cart";
import { renderWithProviders, sampleItem } from "../test/utils";

const pouf = sampleItem({ key: "p2:s1:c1", productId: "p2", name: "Пуф", price: 3790, quantity: 2 });

describe("Cart", () => {
  it("порожній кошик показує повідомлення і посилання в каталог", () => {
    renderWithProviders(<Cart />);
    expect(screen.getByText(/Ваш кошик порожній/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Перейти до каталогу/ })).toHaveAttribute("href", "/catalog");
  });

  it("показує товари, кількість і суму", () => {
    renderWithProviders(<Cart />, [sampleItem(), pouf]);
    expect(screen.getByText("Стіл 'Rodos light'")).toBeInTheDocument();
    expect(screen.getByText("Пуф")).toBeInTheDocument();
    expect(screen.getByText(/Товарів: 3/)).toBeInTheDocument();
    expect(screen.getByText(/Разом:/).textContent?.replace(/\s/g, " ")).toContain("18 480 грн");
  });

  it("кнопка «+» збільшує кількість і суму", async () => {
    renderWithProviders(<Cart />, [sampleItem()]);
    await userEvent.click(screen.getByRole("button", { name: "Збільшити кількість" }));
    expect(screen.getByText(/Товарів: 2/)).toBeInTheDocument();
    expect(screen.getByText(/Разом:/).textContent?.replace(/\s/g, " ")).toContain("21 800 грн");
  });

  it("кнопка «−» неактивна при кількості 1", () => {
    renderWithProviders(<Cart />, [sampleItem()]);
    expect(screen.getByRole("button", { name: "Зменшити кількість" })).toBeDisabled();
  });

  it("видалення рядка прибирає його і показує toast", async () => {
    renderWithProviders(<Cart />, [sampleItem(), pouf]);
    await userEvent.click(screen.getByRole("button", { name: /Видалити Стіл/ }));
    expect(screen.queryByText("Стіл 'Rodos light'")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("видалено з кошика");
  });

  it("«Очистити кошик» очищає список", async () => {
    const { store } = renderWithProviders(<Cart />, [sampleItem(), pouf]);
    await userEvent.click(screen.getByRole("button", { name: "Очистити кошик" }));
    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByText(/Ваш кошик порожній/)).toBeInTheDocument();
  });

  it("кожен рядок має посилання на сторінку товару", () => {
    renderWithProviders(<Cart />, [sampleItem()]);
    const row = screen.getByRole("listitem");
    expect(within(row).getByRole("link", { name: /Rodos light/ })).toHaveAttribute("href", "/product/p1");
  });

  it("є кнопка «Оформити замовлення», що веде на /checkout", () => {
    renderWithProviders(<Cart />, [sampleItem()]);
    expect(screen.getByRole("link", { name: "Оформити замовлення" })).toHaveAttribute("href", "/checkout");
  });

  it("порожній кошик не показує кнопку оформлення", () => {
    renderWithProviders(<Cart />);
    expect(screen.queryByRole("link", { name: "Оформити замовлення" })).not.toBeInTheDocument();
  });
});
