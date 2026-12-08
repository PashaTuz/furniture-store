import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// Типізовані версії хуків — щоб не писати типи в кожному компоненті
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
