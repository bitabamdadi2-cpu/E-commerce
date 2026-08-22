import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as cartService from "../api/services/cartService";
import { useAuth } from "./AuthContext";
import { useSnackbar } from "notistack";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { enqueueSnackbar } = useSnackbar();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busyVariantId, setBusyVariantId] = useState(null);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setLoading(true);
    try {
      const res = await cartService.getCart();
      setCart(res.data?.[0] || null);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = useCallback(
    async (productId, productVariantId) => {
      if (!isAuthenticated) {
        enqueueSnackbar("برای افزودن به سبد خرید ابتدا وارد شوید", { variant: "warning" });
        return { success: false };
      }
      setBusyVariantId(productVariantId);
      try {
        const res = await cartService.addToCart(productId, productVariantId);
        setCart(res.data);
        enqueueSnackbar(res.message || "به سبد خرید اضافه شد", { variant: "success" });
        return res;
      } catch (err) {
        enqueueSnackbar(err.message, { variant: "error" });
        return { success: false };
      } finally {
        setBusyVariantId(null);
      }
    },
    [isAuthenticated, enqueueSnackbar],
  );

  const removeItem = useCallback(
    async (productVariantId) => {
      setBusyVariantId(productVariantId);
      try {
        const res = await cartService.removeFromCart(productVariantId);
        setCart(res.data);
        return res;
      } catch (err) {
        enqueueSnackbar(err.message, { variant: "error" });
        return { success: false };
      } finally {
        setBusyVariantId(null);
      }
    },
    [enqueueSnackbar],
  );

  const itemsCount = useMemo(
    () => cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0,
    [cart],
  );

  const value = useMemo(
    () => ({
      cart,
      loading,
      itemsCount,
      busyVariantId,
      fetchCart,
      addItem,
      removeItem,
    }),
    [cart, loading, itemsCount, busyVariantId, fetchCart, addItem, removeItem],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
};
