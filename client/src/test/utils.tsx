import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import cartReducer, { type CartItem } from "../store/cartSlice";
import checkoutReducer from "../store/checkoutSlice";
import { ToastProvider } from "../components/toast/ToastContext";

export const sampleItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  key: "p1:s1:c1",
  productId: "p1",
  name: "Стіл 'Rodos light'",
  sizeId: "s1",
  sizeName: "700x2000",
  colorId: "c1",
  colorName: "Акація",
  price: 10900,
  image: null,
  quantity: 1,
  ...overrides,
});

/** Рендерить компонент з Redux, Router і Toast — так само, як у справжньому застосунку. */
export function renderWithProviders(ui: ReactElement, items: CartItem[] = [], route = "/") {
  const store = configureStore({
    reducer: { cart: cartReducer, checkout: checkoutReducer },
    preloadedState: { cart: { items }, checkout: { details: null } },
  });
  // У тестах запити не повторюємо (retry: false), щоб помилки з'являлись одразу
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const result = render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    </Provider>,
  );
  return { store, ...result };
}
