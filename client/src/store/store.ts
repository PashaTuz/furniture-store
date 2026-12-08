import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";
import checkoutReducer from "./checkoutSlice";
import { saveCartItems } from "./cartStorage";

export const store = configureStore({
  reducer: { cart: cartReducer, checkout: checkoutReducer },
});

// Після кожної зміни стору записуємо кошик у localStorage
let lastSavedItems = store.getState().cart.items;
store.subscribe(() => {
  const items = store.getState().cart.items;
  if (items !== lastSavedItems) {
    lastSavedItems = items;
    saveCartItems(items);
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
