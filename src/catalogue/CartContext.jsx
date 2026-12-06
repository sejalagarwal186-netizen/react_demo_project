import { createContext, useContext, useEffect, useState } from "react";
import { changeQuantity } from "./cartLogic";
import { readCart, writeCart } from "./cartStorage";

// Lesson 5: one shared cart. Lesson 6: loaded from and saved to the browser.
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [lines, setLines] = useState(readCart);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      writeCart(lines);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [lines]);

  function adjust(product, delta) {
    setLines(current => changeQuantity(current, product, delta));
  }

  return (
    <CartContext.Provider value={{ lines, adjust }}>
      {storageError && (
        <p className="notice notice--error notice--bar" role="alert">
          Cart changes will last for this visit only.
        </p>
      )}
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext);
}
