import { Bot } from "lucide-react";
import ChatMessage from "../ChatMessage/ChatMessage.jsx";
import styles from "./MessageList.module.css";

export default function MessageList({
  conversations,
  isLoading,
  messagesEndRef,
}) {
  const safeConversations = Array.isArray(conversations)
    ? conversations.filter(Boolean)
    : [];

  return (
    <div className={styles.messages}>
      {safeConversations.length === 0 ? (
        <div className={styles.empty}>What are you working on?</div>
      ) : (
        safeConversations.map((msg, index) => (
          <ChatMessage
            key={msg?.id ?? `message-${index}`}
            role={msg?.role ?? "assistant"}
            content={msg?.content ?? ""}
          />
        ))
      )}

      {isLoading && (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingAvatar}>
            <Bot size={18} color="white" />
          </div>
          <div className={styles.loading}>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}
