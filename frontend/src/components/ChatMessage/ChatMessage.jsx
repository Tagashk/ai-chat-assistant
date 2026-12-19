import { User, Bot } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import styles from "./ChatMessage.module.css";

// Only common languages are loaded, to keep the app small.
const languages = { javascript, js: javascript, jsx, typescript, ts: typescript, tsx: typescript, css, html: markup, xml: markup, sql, python, py: python, bash, sh: bash, shell: bash, json };
Object.entries(languages).forEach(([name, lang]) => SyntaxHighlighter.registerLanguage(name, lang));

// Code blocks in AI answers (```js ... ```) get syntax highlighting.
const markdownComponents = {
  // The highlighter draws its own box, so skip Markdown's outer <pre>.
  pre({ children }) {
    return <>{children}</>;
  },
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || "");
    const isBlock = match || String(children).includes("\n");
    if (isBlock && !match) {
      // Code block without a language: plain dark box.
      return (
        <pre>
          <code {...props}>{String(children).replace(/\n$/, "")}</code>
        </pre>
      );
    }
    if (!match) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <SyntaxHighlighter style={vscDarkPlus} language={match[1]} customStyle={{ borderRadius: 8, fontSize: 13, margin: "0 0 16px" }}>
        {String(children).replace(/\n$/, "")}
      </SyntaxHighlighter>
    );
  },
};

export default function ChatMessage({ role, content }) {
  return (
    <div className={`${styles.message} ${styles[role]}`}>
      <div className={`${styles.avatar} ${styles[role]}`}>
        {role === "user" ? (
          <User size={18} color="white" />
        ) : (
          <Bot size={18} color="white" />
        )}
      </div>
      <div className={styles.content}>
        {role === "user" ? (
          content
        ) : (
          <div className={styles.markdownBody}>
            <ReactMarkdown components={markdownComponents}>{content}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
