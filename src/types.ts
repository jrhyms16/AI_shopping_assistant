export interface Product {
  id: number;
  name: string;
  price: number;
  category: string;
  description: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  // Products that were found for this question and sent to the model.
  products?: Product[];
}
