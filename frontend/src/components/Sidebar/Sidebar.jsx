import { MessageSquare, SquarePen } from "lucide-react";
import styles from "./Sidebar.module.css";

export default function Sidebar({ onNewChat }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <MessageSquare size={20} aria-hidden="true" />
          <span>AI Chat Assistant</span>
        </div>
        <button type="button" className={styles.iconBtn} onClick={onNewChat} aria-label="New chat" title="New chat">
          <SquarePen size={20} />
        </button>
      </div>

      <nav className={styles.nav}>
        <button type="button" className={styles.item} onClick={onNewChat}>
          <SquarePen size={18} aria-hidden="true" />
          <span>New chat</span>
        </button>
      </nav>

    </aside>
  );
}
