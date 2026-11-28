import type { Product } from "../types";
import { CATALOGUE } from "../data/catalogue";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "under", "below", "than", "less", "find", "show",
  "need", "want", "please", "something", "any", "you", "have", "can", "got",
]);

// Reads a budget such as "under $200" or "less than 150" from the question.
export function parseBudget(query: string): number | null {
  const match = query.match(/(?:under|below|less than|up to|upto|max|<)\s*\$?\s*(\d+(?:\.\d+)?)/i);
  return match ? Number(match[1]) : null;
}

// Simple retrieval: score products by how many question words appear in their
// text, keep those within budget, and return the best few. The result is sent
// to the model as context so its answer stays based on real catalogue data.
export function retrieve(query: string, limit = 5): Product[] {
  const budget = parseBudget(query);
  const words = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  return CATALOGUE.map((product) => {
    const text = `${product.name} ${product.category} ${product.description}`.toLowerCase();
    const score = words.reduce((sum, w) => sum + (text.includes(w) ? 1 : 0), 0);
    return { product, score };
  })
    .filter(({ product, score }) => score > 0 && (budget === null || product.price <= budget))
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .slice(0, limit)
    .map(({ product }) => product);
}
