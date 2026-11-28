import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Message } from "./types";
import { retrieve } from "./lib/retrieve";
import { streamReply } from "./lib/chatClient";

const SUGGESTIONS = [
  "Gift for my mother under $200",
  "A watch for work",
  "Something for travel",
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  // Keep the newest text in view while the reply streams in.
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const send = async (text: string) => {
    const question = text.trim();
    if (!question || busy) return;

    const context = retrieve(question);
    const history: Message[] = [...messages, { role: "user", content: question }];

    setMessages([...history, { role: "assistant", content: "", products: context }]);
    setInput("");
    setError("");
    setBusy(true);

    try {
      for await (const chunk of streamReply(history, context)) {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + chunk };
          return next;
        });
      }
    } catch {
      setError("The reply was interrupted. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void send(input);
  };

  return (
    <div className="chat">
      <header>
        <h1>AI Shopping Assistant</h1>
        <p className="muted">Ask in plain language. Answers are based on the store catalogue.</p>
      </header>

      <div className="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="empty">
            <p>Try one of these:</p>
            <div className="chips">
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`msg msg--${m.role}`}>
            <p className="msg__text">{m.content || (busy && i === messages.length - 1 ? "Thinking..." : "")}</p>
            {m.role === "assistant" && m.products && m.products.length > 0 && (
              <p className="msg__found">
                Matched: {m.products.map((p) => `${p.name} ($${p.price})`).join(", ")}
              </p>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="composer">
        <input
          type="text"
          placeholder="What are you looking for?"
          aria-label="Your message"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
        />
        <button type="submit" disabled={busy || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
