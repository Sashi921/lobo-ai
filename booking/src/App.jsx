import { useMemo, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:8000";

function App() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Tell me your symptom and preferred time. I will suggest doctor slots.",
      matches: [],
    },
  ]);

  const hasMessages = useMemo(() => messages.length > 0, [messages]);

  const handleSend = async (event) => {
    event.preventDefault();

    const message = input.trim();
    if (!message || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: message,
        matches: [],
      },
    ]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || "Unable to get AI response right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data?.reply || "I could not generate a reply right now.",
          matches: Array.isArray(data?.matches) ? data.matches : [],
        },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: error.message || "Something went wrong.",
          matches: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="bg-grid" aria-hidden="true" />
      <div className="bg-glow" aria-hidden="true" />

      <header className="topbar">
        <div className="logo-pill">Apoint AI</div>
        <nav className="links">
          <a href="#">Product</a>
          <a href="#">Docs</a>
          <a href="#">Pricing</a>
        </nav>
        <button className="cta">Start booking</button>
      </header>

      <main className="hero">
        <p className="eyebrow">AI Appointment Assistant</p>
        <h1>Book smarter with conversational care</h1>
        <p className="subtitle">Type symptoms naturally. Get doctor suggestions and available slots instantly.</p>

        <section className="chat-shell">
          <div className="chat-log">
            {hasMessages &&
              messages.map((msg, index) => (
                <article key={`${msg.role}-${index}`} className={`bubble ${msg.role}`}>
                  <p>{msg.text}</p>

                  {msg.role === "assistant" && msg.matches?.length > 0 && (
                    <div className="match-list">
                      {msg.matches.slice(0, 6).map((slot, slotIndex) => (
                        <div className="match-card" key={`${slot.doctorId || "slot"}-${slotIndex}-${slot.date}-${slot.time}`}>
                          <strong>{slot.doctorName || "Doctor"}</strong>
                          <span>{slot.specialization || "Specialist"}</span>
                          <span>
                            {slot.date} at {slot.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}

            {loading && <article className="bubble assistant">Thinking...</article>}
          </div>

          <form className="composer" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Example: I have skin rash and need doctor tomorrow morning"
            />
            <button type="submit" disabled={loading}>
              {loading ? "Sending" : "Send"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default App;
