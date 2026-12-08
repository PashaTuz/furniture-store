import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CheckoutDetails } from "../schemas/checkout";

interface CheckoutState {
  /** Дані доставки, які користувач ввів і підтвердив у формі (null — ще не вводив) */
  details: CheckoutDetails | null;
}

const initialState: CheckoutState = { details: null };

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setShippingDetails(state, action: PayloadAction<CheckoutDetails>) {
      state.details = action.payload;
    },
    clearShippingDetails(state) {
      state.details = null;
    },
  },
});

export const { setShippingDetails, clearShippingDetails } = checkoutSlice.actions;
export default checkoutSlice.reducer;
