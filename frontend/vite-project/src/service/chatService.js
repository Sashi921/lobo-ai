const getChatEndpoint = () => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL;

  if (baseUrl) {
    return `${baseUrl.replace(/\/$/, "")}/api/ai/chat`;
  }

  return "http://localhost:8000/api/ai/chat";
};

const chat = async (message, messages = []) => {
  const text = message?.trim();

  if (!text) {
    return { reply: "Please enter a message" };
  }

  const response = await fetch(getChatEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message: text,
      messages
    })
  });

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
};

export default { chat };
