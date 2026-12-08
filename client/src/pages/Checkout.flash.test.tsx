import { describe, expect, it, vi } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Checkout from "./Checkout";
import api from "../api/axios";
import { renderWithProviders, sampleItem } from "../test/utils";

vi.mock("../api/axios", () => ({ default: { post: vi.fn() } }));

// Імітуємо «роутер ще не встиг перейти»: navigate нічого не робить, а кошик уже очищений
const navigate = vi.fn();
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useNavigate: () => navigate,
}));

describe("Checkout: момент між очищенням кошика і переходом", () => {
  it("не мигає «Нічого оформлювати» після успішного замовлення", async () => {
    vi.mocked(api.post).mockResolvedValue({ data: { id: 42 } });
    const { store } = renderWithProviders(<Checkout />, [sampleItem()]);

    await userEvent.type(screen.getByLabelText("Місто"), "Варшава");
    await userEvent.type(screen.getByLabelText("Вулиця, будинок, квартира"), "вул. Квіткова 12");
    await userEvent.type(screen.getByLabelText("Телефон"), "+48 600 123 456");
    await userEvent.click(screen.getByRole("button", { name: "Оформити замовлення" }));

    await waitFor(() => expect(store.getState().cart.items).toEqual([]));
    await new Promise((resolve) => setTimeout(resolve, 100)); // час на перерендер
    expect(navigate).toHaveBeenCalledWith("/order-success/42", expect.anything());
    expect(screen.queryByText("Нічого оформлювати")).not.toBeInTheDocument();
  });
});
