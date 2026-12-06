// Lesson 5: plain JavaScript cart rules (no React in here)
export function changeQuantity(lines, product, delta) {
  const existing = lines.find(line => line.id === product.id);
  if (!existing) {
    if (delta <= 0) return lines;
    return [...lines, { ...product, quantity: delta }];
  }
  const quantity = existing.quantity + delta;
  if (quantity <= 0) return lines.filter(line => line.id !== product.id);
  return lines.map(line => line.id === product.id ? { ...line, quantity } : line);
}
