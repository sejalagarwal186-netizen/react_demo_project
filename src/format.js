// Rupees with Indian digit grouping: 1500 -> ₹1,500
export function money(value) {
  return "₹" + Number(value).toLocaleString("en-IN");
}

// Same category always gets the same colour chip (0-3)
export function chipTone(text = "") {
  let hash = 0;
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) % 4;
  return hash;
}
