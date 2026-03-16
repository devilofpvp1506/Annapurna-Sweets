import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, User, Loader2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { chatWithGemini, searchSweetsInfo } from '../services/geminiService';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { useAuthState } from 'react-firebase-hooks/auth';

export const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [user] = useAuthState(auth);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (user) {
      const path = `chats/${user.uid}/messages`;
      const q = query(
        collection(db, 'chats', user.uid, 'messages'),
        orderBy('createdAt', 'asc')
      );
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setMessages(msgs);
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, path);
      });
      return () => unsubscribe();
    }
  }, [user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !user) return;

    const userMessage = input;
    setInput('');
    setIsLoading(true);

    try {
      // Save user message to Firestore
      const path = `chats/${user.uid}/messages`;
      try {
        await addDoc(collection(db, 'chats', user.uid, 'messages'), {
          uid: user.uid,
          role: 'user',
          text: userMessage,
          createdAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }

      // Prepare history for Gemini
      const history: { role: "user" | "model"; parts: { text: string }[] }[] = messages.map(m => ({
        role: (m.role === 'user' ? 'user' : 'model') as "user" | "model",
        parts: [{ text: m.text }]
      }));

      // Check if it's a search query (optional heuristic)
      let responseText = '';
      if (userMessage.toLowerCase().includes('search') || userMessage.toLowerCase().includes('latest') || userMessage.toLowerCase().includes('history of')) {
        const searchResult = await searchSweetsInfo(userMessage);
        responseText = searchResult.text;
      } else {
        responseText = await chatWithGemini(userMessage, history);
      }

      // Save model response to Firestore
      try {
        await addDoc(collection(db, 'chats', user.uid, 'messages'), {
          uid: user.uid,
          role: 'model',
          text: responseText,
          createdAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    } catch (error) {
      console.error("Chat error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white w-80 md:w-96 h-[500px] rounded-3xl shadow-2xl border border-gold/20 flex flex-col overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="bg-maroon p-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gold flex items-center justify-center">
                  <Bot className="text-maroon" size={24} />
                </div>
                <div>
                  <h3 className="text-gold font-serif font-bold">Annapurna AI</h3>
                  <p className="text-[10px] text-gold/60 uppercase tracking-widest">Always here to help</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-gold/60 hover:text-gold">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-grow overflow-y-auto p-4 space-y-4 bg-cream/30">
              {messages.length === 0 && (
                <div className="text-center py-10">
                  <Bot className="mx-auto text-gold/40 mb-2" size={48} />
                  <p className="text-sm text-ink/40">Namaste! How can I help you today?</p>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-maroon text-gold rounded-tr-none' 
                      : 'bg-white text-ink border border-gold/10 rounded-tl-none shadow-sm'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-gold/10 shadow-sm">
                    <Loader2 className="animate-spin text-gold" size={16} />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-gold/10 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-grow bg-cream/50 border border-gold/20 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-maroon"
              />
              <button 
                type="submit" 
                disabled={isLoading || !user}
                className="bg-maroon text-gold p-2 rounded-full hover:bg-gold hover:text-maroon transition-all disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
            {!user && (
              <div className="px-4 pb-4 text-[10px] text-center text-maroon font-bold uppercase tracking-widest">
                Please login to chat with AI
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="bg-maroon text-gold w-14 h-14 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};
