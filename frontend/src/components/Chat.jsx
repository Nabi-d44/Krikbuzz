import { useState } from "react";
import { useSelector } from "react-redux";
import { sendMessage } from "../apis/chatApi";

const Chat = ({ matchId, messages, loading, error, onLogin }) => {
  const { user } = useSelector((state) => state.auth);

  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const handleSend = async () => {
    if (!text.trim() || sending) return;

    try {
      setSending(true);
      setSendError("");

      await sendMessage(matchId, text.trim());

      setText("");
    } catch (error) {
      setSendError(error.response?.data?.message || "Could not send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <div style={{ padding: 16 }}>
      <h2>Fan chat</h2>

      {loading && <p>Loading messages...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && messages.length === 0 && (
        <p>No messages yet. Start the conversation!</p>
      )}

      <div
        role="log"
        aria-label="Fan chat messages"
        style={{
          maxHeight: 300,
          overflowY: "auto",
          border: "1px solid var(--line)",
          borderRadius: 8,
          padding: 12,
        }}
      >
        {messages.map((message) => (
          <div
            key={message._id}
            style={{
              marginBottom: 12,
              overflowWrap: "anywhere",
            }}
          >
            <strong>{message.userId?.name || "Fan"}</strong>

            <small style={{ marginLeft: 10 }}>
              {new Date(message.createdAt).toLocaleTimeString()}
            </small>

            <p style={{ margin: "4px 0" }}>{message.text}</p>
          </div>
        ))}
      </div>
      {user ? (
        <div style={{ marginTop: 12 }}>
          <div
            style={{
              display: "flex",
              gap: 8,
            }}
          >
            <input
              type="text"
              placeholder="Write a message..."
              aria-label="Chat message"
              value={text}
              maxLength={300}
              disabled={sending}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  handleSend();
                }
              }}
              style={{
                flex: 1,
                minWidth: 0,
                padding: 10,
              }}
            />

            <button className="primary send-action" onClick={handleSend} disabled={sending || !text.trim()}>
              {sending ? "Sending..." : "Send"}
            </button>
          </div>

          <small>{text.length}/300</small>

          {sendError && (
            <p role="alert" >
              {sendError}
            </p>
          )}
        </div>
      ) : (
        <button className="primary mt-4" onClick={onLogin}>Sign in to chat</button>
      )}
    </div>
  );
};

export default Chat;
