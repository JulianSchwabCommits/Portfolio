import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Maximize2 } from "lucide-react";
import { use_theme } from "../context/ThemeContext";
import { useChatContext } from "../context/ChatContext";

interface ChatbotProps {
  onExpand?: () => void;
  initialMessage?: string;
}

const Chatbot = ({ onExpand, initialMessage }: ChatbotProps) => {
  const { messages, setMessages, isLoading, setIsLoading } = useChatContext();
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { theme } = use_theme();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle initial message from search popup
  useEffect(() => {
    if (initialMessage && initialMessage.trim()) {
      setInput(initialMessage);
    }
  }, [initialMessage]);

  const resetChat = () => {
    setMessages([
      { id: 1, text: "Hi! I'm Max, Julian's AI assistant. How can I help you learn more about Julian?", sender: "bot" },
      { id: 2, text: "Chat history cleared! 🧹 Fresh start, what would you like to know?", sender: "bot" }
    ]);
  };

  const handleSendMessage = async () => {
    if (input.trim() === "" || isLoading) return;

    // Check for /clear command
    if (input.trim() === "/clear") {
      resetChat();
      setInput("");
      return;
    }

    const userMessage = {
      id: messages.length + 1,
      text: input,
      sender: "user" as const
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      // Use the secure Cloudflare function instead of calling Gemini API directly
      const conversationHistory = messages.filter(msg => msg.id !== userMessage.id);
      const fullMessages = [...conversationHistory, { sender: "user", text: input }];

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ messages: fullMessages })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Chat API Error:', errorData);
        throw new Error(`API error: ${response.status} - ${errorData.error || 'Unknown error'}`);
      }

      const data = await response.json();

      if (!data.text) {
        throw new Error('Invalid response format');
      }

      const botMessage = {
        id: messages.length + 2,
        text: data.text,
        sender: "bot" as const
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage = {
        id: messages.length + 2,
        text: "Sorry, I encountered an error. Please try again.",
        sender: "bot" as const
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      className={`glass-morphism rounded-2xl flex flex-col h-[400px] transform-gpu transition-all duration-200 ${theme === 'light'
          ? 'text-gray-800 shadow-lg shadow-gray-900/20'
          : 'text-white shadow-lg shadow-black/20'
        }`}
      whileHover={{
        scale: 1.02,
        boxShadow: theme === 'light'
          ? '0 25px 50px -12px rgba(0, 0, 0, 0.3)'
          : '0 25px 50px -12px rgba(255, 255, 255, 0.1)'
      }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex justify-end items-center p-4 relative z-10">
        {onExpand && (
          <motion.button
            onClick={onExpand}
            className={`p-2 rounded-full transition-all duration-200 absolute top-2 right-2 ${theme === 'light'
                ? 'hover:bg-gray-200 text-gray-800'
                : 'hover:bg-white/10 text-white'
              }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Maximize2 className={`w-5 h-5 ${theme === 'light' ? 'text-gray-800' : 'text-white'}`} />
          </motion.button>
        )}
      </div>
      <div className="flex-1 p-4 overflow-y-auto scrollbar-none -mt-8 pb-16">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"
                } mb-4`}
            >
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl transition-all duration-200 ${message.sender === "user"
                  ? theme === 'light'
                    ? 'bg-gray-100 text-gray-800 shadow-sm shadow-gray-900/10'
                    : 'bg-white/10 text-white shadow-sm shadow-black/20'
                  : theme === 'light'
                    ? 'bg-gray-50 text-gray-800 shadow-sm shadow-gray-900/10'
                    : 'bg-white/5 text-white shadow-sm shadow-black/20'
                  } markdown-content`}
                style={{
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word'
                }}
              >
                {message.sender === "bot" ? (
                  <div dangerouslySetInnerHTML={{
                    __html: message.text
                      // Render markdown links first
                      .replace(
                        /\[([^\]]+)\]\(([^)]+)\)/g,
                        (_, text, url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`
                      )
                      // Then render plain URLs that are not already inside an anchor tag
                      .replace(
                        /(?<![">])((https?:\/\/)[^\s<]+)/g,
                        (url) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`
                      )
                      // Convert markdown bold
                      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
                      // Convert markdown italic
                      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
                  }} />
                ) : (
                  message.text
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 absolute bottom-0 left-0 right-0 z-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isLoading) handleSendMessage();
          }}
          className="flex"
        >
          <div className="relative flex-1">
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                // Auto-resize the textarea
                const textarea = e.target as HTMLTextAreaElement;
                textarea.style.height = '40px';
                const newHeight = Math.min(textarea.scrollHeight, 120);
                textarea.style.height = `${newHeight}px`;
                // Update border radius based on height
                textarea.style.borderRadius = newHeight > 40 ? '1rem' : '9999px';
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !isLoading) {
                  e.preventDefault();
                  handleSendMessage();
                  // Reset height and border radius after sending
                  const textarea = e.target as HTMLTextAreaElement;
                  textarea.style.height = '40px';
                  textarea.style.borderRadius = '9999px';
                }
              }}
              placeholder="Ask me anything."
              className={`w-full py-2 px-4 resize-none overflow-y-auto scrollbar-none transition-all duration-200 ${theme === 'light'
                ? 'bg-gray-100 text-gray-800 placeholder-gray-500 focus:bg-gray-50 shadow-sm shadow-gray-900/10'
                : 'bg-white/5 text-white placeholder-gray-400 focus:bg-white/10 shadow-sm shadow-black/20'
                } focus:outline-none focus:ring-1 ${theme === 'light' ? 'focus:ring-gray-300' : 'focus:ring-white/20'}`}
              style={{
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                height: '40px',
                maxHeight: '120px',
                borderRadius: '9999px'
              }}
            />
          </div>
        </form>
      </div>
    </motion.div>
  );
};

export default Chatbot;
