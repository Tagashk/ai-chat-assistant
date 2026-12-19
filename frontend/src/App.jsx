import { useState, useEffect, useRef } from "react";
import api from "./api.js";
import { resetSessionId } from "./utils/session.js";
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import ChatHeader from "./components/ChatHeader/ChatHeader.jsx";
import MessageList from "./components/MessageList/MessageList.jsx";
import ChatInput from "./components/ChatInput/ChatInput.jsx";
import "./App.css";

function App() {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Load this browser's saved conversation once on start.
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const response = await api.get("/chat/conversations");
        if (response.data.success) {
          const rawData = response.data?.data;
          const nextConversations = Array.isArray(rawData?.conversations)
            ? rawData.conversations
            : Array.isArray(rawData)
              ? rawData
              : [];
          setConversations(nextConversations);
        }
      } catch (error) {
        console.error("Error fetching conversations:", error);
      }
    };
    fetchConversations();
  }, []);


  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  const handleSendMessage = async (question) => {
    // Optimistically add user message
    const tempUserMessage = {
      id: Date.now(),
      role: "user",
      content: question,
    };
    setConversations((prev) => {
      const current = Array.isArray(prev) ? prev : [];
      return [...current, tempUserMessage];
    });
    setIsLoading(true);

    try {
      const response = await api.post("/chat/conversations", {
        question,
      });
      if (response.data.success) {
        const { userConversation, assistantConversation } =
          response.data?.data || {};
        // Replace temp message with real ones
        setConversations((prev) => {
          const current = Array.isArray(prev) ? prev : [];
          const filtered = current.filter(
            (msg) => msg.id !== tempUserMessage.id,
          );
          return [
            ...filtered,
            ...(userConversation ? [userConversation] : []),
            ...(assistantConversation ? [assistantConversation] : []),
          ];
        });
      }
    } catch (error) {
      console.error("Error posting conversation:", error);

      // Extract error message from backend response or use a realistic fallback
      const errorMessage =
        error.response?.data?.message ||
        "There was an error generating a response.";

      // Add error message to chat
      const errorConversation = {
        id: Date.now() + 1,
        role: "assistant",
        content: errorMessage,
      };

      setConversations((prev) => {
        const current = Array.isArray(prev) ? prev : [];
        return [...current, errorConversation];
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Start a fresh conversation with a new chat id.
  const handleNewChat = () => {
    if (isLoading) return;
    resetSessionId();
    setConversations([]);
  };

  return (
    <div className="app">
      <Sidebar onNewChat={handleNewChat} />

      <main className="chat">
        <ChatHeader onNewChat={handleNewChat} />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
