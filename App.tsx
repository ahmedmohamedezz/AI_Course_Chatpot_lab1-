
import React, { useState, useRef, useEffect } from 'react';
import { Message, MessageSender } from './types';
import { generateImage } from './services/geminiService';
import ChatInput from './components/ChatInput';
import ChatMessage from './components/ChatMessage';
import { BotIcon } from './components/IconComponents';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'initial-message',
      sender: MessageSender.BOT,
      text: 'Hello! I can create an image from your words. What would you like to see?',
    },
  ]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (prompt: string) => {
    if (!prompt.trim() || isLoading) return;

    setError(null);
    const userMessage: Message = {
      id: `user-${Date.now()}`,
      sender: MessageSender.USER,
      text: prompt,
    };

    const loadingMessage: Message = {
      id: `bot-loading-${Date.now()}`,
      sender: MessageSender.BOT,
      isLoading: true,
    };

    setMessages((prevMessages) => [...prevMessages, userMessage, loadingMessage]);
    setIsLoading(true);

    try {
      const imageUrl = await generateImage(prompt);
      const botImageMessage: Message = {
        id: `bot-image-${Date.now()}`,
        sender: MessageSender.BOT,
        imageUrl,
      };
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => !msg.isLoading),
        botImageMessage,
      ]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      const botErrorMessage: Message = {
        id: `bot-error-${Date.now()}`,
        sender: MessageSender.BOT,
        text: `Sorry, I couldn't generate an image. ${errorMessage}`,
      };
      setMessages((prevMessages) => [
        ...prevMessages.filter((msg) => !msg.isLoading),
        botErrorMessage,
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 font-sans">
       <header className="bg-white shadow-sm p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center text-white">
          <BotIcon />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-800">Gemini Image Bot</h1>
          <p className="text-sm text-gray-500">AI-powered image generation</p>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}
        {error && (
            <div className="flex justify-center">
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">
                    <strong className="font-bold">Error: </strong>
                    <span className="block sm:inline">{error}</span>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200 p-4 sticky bottom-0">
        <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
      </footer>
    </div>
  );
};

export default App;
