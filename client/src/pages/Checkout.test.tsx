import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Checkout from "./Checkout";
import { renderWithProviders, sampleItem } from "../test/utils";

const pouf = sampleItem({ key: "p2:s1:c1", productId: "p2", name: "Пуф", price: 3790, quantity: 2 });

async function fillForm(v: { city?: string; address?: string; phone?: string; comment?: string }) {
  if (v.city) await userEvent.type(screen.getByLabelText("Місто"), v.city);
  if (v.address) await userEvent.type(screen.getByLabelText("Вулиця, будинок, квартира"), v.address);
  if (v.phone) await userEvent.type(screen.getByLabelText("Телефон"), v.phone);
  if (v.comment) await userEvent.type(screen.getByLabelText(/Коментар/), v.comment);
}
const submit = () => userEvent.click(screen.getByRole("button", { name: "Підтвердити дані" }));

describe("Checkout", () => {
  it("порожній кошик -> повідомлення замість форми", () => {
    renderWithProviders(<Checkout />);
    expect(screen.getByText("Нічого оформлювати")).toBeInTheDocument();
    expect(screen.queryByLabelText("Місто")).not.toBeInTheDocument();
  });

  it("показує склад замовлення і суму", () => {
    renderWithProviders(<Checkout />, [sampleItem(), pouf]);
    expect(screen.getByText(/Rodos light/)).toBeInTheDocument();
    expect(screen.getByText(/Разом \(3\)/).parentElement?.textContent?.replace(/\s/g, " ")).toContain("18 480 грн");
  });

  it("порожня форма показує помилки і нічого не зберігає", async () => {
    const { store } = renderWithProviders(<Checkout />, [sampleItem()]);
    await submit();
    expect(await screen.findByText("Вкажіть місто")).toBeInTheDocument();
    expect(screen.getByText("Вкажіть номер телефону")).toBeInTheDocument();
    expect(store.getState().checkout.details).toBeNull();
  });

  it("некоректний телефон не проходить", async () => {
    renderWithProviders(<Checkout />, [sampleItem()]);
    await fillForm({ city: "Київ", address: "вул. Хрещатик 1", phone: "12345" });
    await submit();
    expect(await screen.findByText("Номер має містити від 9 до 15 цифр")).toBeInTheDocument();
  });

  it("правильні дані зберігаються в Redux з нормалізованим телефоном", async () => {
    const { store } = renderWithProviders(<Checkout />, [sampleItem()]);
    await fillForm({ city: "Варшава", address: "вул. Квіткова 12", phone: "+48 600 123 456", comment: "Дзвоніть після 18" });
    await submit();
    await screen.findByRole("status");
    expect(store.getState().checkout.details).toEqual({
      city: "Варшава", address: "вул. Квіткова 12", phone: "+48600123456", comment: "Дзвоніть після 18",
    });
    expect(screen.getByRole("note")).toHaveTextContent("+48600123456");
  });

  it("поле з помилкою має aria-invalid", async () => {
    renderWithProviders(<Checkout />, [sampleItem()]);
    await submit();
    await screen.findByText("Вкажіть місто");
    expect(screen.getByLabelText("Місто")).toHaveAttribute("aria-invalid", "true");
  });

  it("«Скинути» прибирає збережені дані", async () => {
    const { store } = renderWithProviders(<Checkout />, [sampleItem()]);
    await fillForm({ city: "Київ", address: "вул. Хрещатик 1", phone: "600123456" });
    await submit();
    await userEvent.click(await screen.findByRole("button", { name: "Скинути" }));
    expect(store.getState().checkout.details).toBeNull();
  });
});
