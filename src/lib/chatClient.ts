import type { Message, Product } from "../types";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Used when no AI backend is available, so the demo still works.
async function* demoReply(context: Product[]): AsyncGenerator<string> {
  const text =
    context.length === 0
      ? "(Demo mode, no AI backend connected) I could not find a matching product. Try naming an item, a category or a budget, for example: gift under $200."
      : "(Demo mode, no AI backend connected) Here are the best matches:\n" +
        context.map((p) => `- ${p.name} ($${p.price}): ${p.description}`).join("\n");

  for (const word of text.split(" ")) {
    await sleep(25);
    yield word + " ";
  }
}

// Streams the assistant reply as text chunks. It calls the serverless endpoint
// /api/chat. If that endpoint is missing or fails before any text arrives, it
// falls back to a local demo reply.
export async function* streamReply(messages: Message[], context: Product[]): AsyncGenerator<string> {
  let started = false;

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages: messages.map(({ role, content }) => ({ role, content })),
        context,
      }),
    });

    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !res.body || type.includes("text/html")) throw new Error("No AI backend");

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      started = true;
      yield decoder.decode(value, { stream: true });
    }
  } catch (err) {
    if (started) throw err;
    yield* demoReply(context);
  }
}
