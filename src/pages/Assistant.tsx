import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenAI } from "@google/genai";
import { useAuth } from '../contexts/AuthContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function Assistant() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `Merhaba ${user?.displayName?.split(' ')[0] || 'Papara Kullanıcısı'}, ben Papara Asistan. Sana nasıl yardımcı olabilirim?` }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          {
            role: "user",
            parts: [{ text: `Sen Papara'nın akıllı asistanısın. Kullanıcı adı: ${user?.displayName}, Bakiye: ${userData?.balance} TL, Hesap No: ${userData?.accountNumber}. Papara hakkında bilgi ver, işlemleri açıkla ve kullanıcıya yardımcı ol. Cevapların kısa, öz ve samimi olsun. Kullanıcı sorusu: ${userMessage}` }]
          }
        ],
        config: {
          systemInstruction: "Sen Papara'nın Noir Edition temalı, modern ve yardımsever asistanısın. Papara'nın özelliklerini (Cashback, Kartlar, Yatırım, Bağış, Para Transferi) iyi biliyorsun. Kullanıcıya her zaman 'sen' diye hitap et."
        }
      });

      const aiResponse = response.text || "Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar dene.";
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);
    } catch (error) {
      console.error('Assistant Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "Bir hata oluştu, lütfen daha sonra tekrar dene." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-on-primary text-sm">smart_toy</span>
              </div>
              <h1 className="text-[#FDFF9D] font-bold text-lg tracking-tight">Papara Asistan</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 py-4 overflow-y-auto space-y-4 no-scrollbar pb-24">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-primary text-on-primary rounded-tr-none shadow-lg' 
                : 'bg-surface-container-low text-on-surface rounded-tl-none border border-outline-variant/10'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-surface-container-low p-4 rounded-2xl rounded-tl-none border border-outline-variant/10 flex gap-1">
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface/80 backdrop-blur-md border-t border-outline-variant/10">
        <div className="max-w-2xl mx-auto flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Mesajını yaz..."
            className="flex-grow bg-surface-container-high border-none rounded-xl py-3 px-4 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all text-sm"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-12 h-12 bg-primary text-on-primary rounded-xl flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
