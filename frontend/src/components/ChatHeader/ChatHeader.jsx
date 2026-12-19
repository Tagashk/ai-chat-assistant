import { SquarePen } from "lucide-react";
import styles from "./ChatHeader.module.css";

export default function ChatHeader({ onNewChat }) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span>AI Chat Assistant</span>
      </div>
      <div className={styles.right}>
        <button type="button" className={styles.newChat} onClick={onNewChat} aria-label="New chat" title="New chat">
          <SquarePen size={18} />
        </button>
      </div>
    </header>
  );
}
