// Lesson 6: keep the cart in the browser between visits
const key = "react-lab-cart-v1";

export function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    if (!Array.isArray(value)) return [];
    return value.filter(line => line && Number.isInteger(line.id) &&
      typeof line.name === "string" && Number.isFinite(line.price) &&
      Number.isInteger(line.quantity) && line.quantity > 0);
  } catch {
    return [];
  }
}

export function writeCart(lines) {
  localStorage.setItem(key, JSON.stringify(lines));
}
