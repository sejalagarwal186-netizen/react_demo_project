import { useEffect, useState } from "react";

// Lesson 3: read products from the practice API (GET /products)
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus("loading");
      try {
        const response = await fetch("http://localhost:3001/products", {
          signal: controller.signal
        });
        if (!response.ok) throw new Error("Request failed");
        const data = await response.json();
        if (!controller.signal.aborted) {
          setProducts(data);
          setStatus("ready");
        }
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    load();
    return () => controller.abort();
  }, [attempt]);

  return { products, status, retry: () => setAttempt(value => value + 1) };
}
