import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import Checkout from "./Checkout";
import api from "../api/axios";
import { renderWithProviders, sampleItem } from "../test/utils";

vi.mock("../api/axios", () => ({ default: { post: vi.fn() } }));
const post = vi.mocked(api.post);

const pouf = sampleItem({ key: "p2:s1:c1", productId: "p2", sizeId: "s9", name: "Пуф", price: 3790, quantity: 2 });
const page = (
  <Routes>
    <Route path="/checkout" element={<Checkout />} />
    <Route path="/catalog" element={<p>catalog page</p>} />
  </Routes>
);
const render = (items = [sampleItem(), pouf]) => renderWithProviders(page, items, "/checkout");

async function fillForm(v: { city?: string; address?: string; phone?: string; comment?: string }) {
  if (v.city) await userEvent.type(screen.getByLabelText("Місто"), v.city);
  if (v.address) await userEvent.type(screen.getByLabelText("Вулиця, будинок, квартира"), v.address);
  if (v.phone) await userEvent.type(screen.getByLabelText("Телефон"), v.phone);
  if (v.comment) await userEvent.type(screen.getByLabelText(/Коментар/), v.comment);
}
const submit = () => userEvent.click(screen.getByRole("button", { name: /Оформити замовлення|Оформлюємо/ }));
const goodForm = { city: "Варшава", address: "вул. Квіткова 12", phone: "+48 600 123 456" };

// Відхилення через thenable: vitest не бачить зайвого необробленого rejection
const rejecting = (error: unknown) => ({ then: (_ok: unknown, fail: (e: unknown) => void) => fail(error) }) as unknown as Promise<never>;

describe("Checkout", () => {
  beforeEach(() => {
    post.mockReset();
  });

  it("порожній кошик -> повідомлення замість форми", () => {
    render([]);
    expect(screen.getByText("Нічого оформлювати")).toBeInTheDocument();
    expect(screen.queryByLabelText("Місто")).not.toBeInTheDocument();
  });

  it("показує склад замовлення і суму", () => {
    render();
    expect(screen.getByText(/Rodos light/)).toBeInTheDocument();
    expect(screen.getByText(/Разом \(3\)/).parentElement?.textContent?.replace(/\s/g, " ")).toContain("18 480 грн");
  });

  it("порожня форма показує помилки і не йде на сервер", async () => {
    render();
    await submit();
    expect(await screen.findByText("Вкажіть місто")).toBeInTheDocument();
    expect(screen.getByText("Вкажіть номер телефону")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("некоректний телефон не проходить", async () => {
    render();
    await fillForm({ ...goodForm, phone: "12345" });
    await submit();
    expect(await screen.findByText("Номер має містити від 9 до 15 цифр")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("успіх: відправляє правильне тіло, очищає кошик і веде в каталог", async () => {
    post.mockResolvedValue({ data: { id: 42, total: 18480 } });
    const { store } = render();
    await fillForm({ ...goodForm, comment: "Після 18" });
    await submit();
    expect(await screen.findByText("catalog page")).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith("/orders", {
      shippingAddress: "Варшава, вул. Квіткова 12; тел.: +48600123456; коментар: Після 18",
      items: [
        { productId: "p1", sizeId: "s1", quantity: 1 },
        { productId: "p2", sizeId: "s9", quantity: 2 },
      ],
    });
    expect(store.getState().cart.items).toEqual([]);
    expect(screen.getByRole("status")).toHaveTextContent("Замовлення №42 оформлено");
  });

  it("помилка сервера: показує її, кошик НЕ очищується, дані форми лишаються", async () => {
    post.mockImplementation(() => rejecting(Object.assign(new Error("400"), { response: { status: 400, data: { error: "Адреса доставки занадто коротка" } } })));
    const { store } = render();
    await fillForm(goodForm);
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Адреса доставки занадто коротка");
    expect(store.getState().cart.items).toHaveLength(2);
    expect(screen.getByLabelText("Місто")).toHaveValue("Варшава");
    expect(screen.queryByText("catalog page")).not.toBeInTheDocument();
  });

  it("помилка мережі показує повідомлення про зв'язок", async () => {
    post.mockImplementation(() => rejecting(new Error("Network Error")));
    render();
    await fillForm(goodForm);
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Немає зв'язку");
  });

  it("під час запиту кнопка заблокована (захист від подвійного замовлення)", async () => {
    let resolveOrder: (v: unknown) => void = () => {};
    post.mockImplementation(() => new Promise((res) => { resolveOrder = res; }));
    render();
    await fillForm(goodForm);
    await submit();
    const button = await screen.findByRole("button", { name: "Оформлюємо..." });
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(post).toHaveBeenCalledTimes(1);
    resolveOrder({ data: { id: 1 } });
    await waitFor(() => expect(screen.getByText("catalog page")).toBeInTheDocument());
  });

  it("після помилки можна спробувати ще раз", async () => {
    post.mockImplementationOnce(() => rejecting(new Error("Network Error")));
    post.mockResolvedValueOnce({ data: { id: 5 } });
    render();
    await fillForm(goodForm);
    await submit();
    await screen.findByRole("alert");
    await submit();
    expect(await screen.findByText("catalog page")).toBeInTheDocument();
    expect(post).toHaveBeenCalledTimes(2);
  });
});
