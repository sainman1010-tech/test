import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp, doc, setDoc } from 'firebase/firestore';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'support';
  timestamp: any;
}

export default function SupportChat() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'support_chats', user.uid, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !user) return;

    const text = input;
    setInput('');

    try {
      await addDoc(collection(db, 'support_chats', user.uid, 'messages'), {
        text,
        sender: 'user',
        timestamp: serverTimestamp()
      });

      // Update the chat metadata for admin list
      await setDoc(doc(db, 'support_requests', user.uid), {
        userId: user.uid,
        userEmail: user.email || 'Bilinmeyen Kullanıcı',
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
        status: 'open'
      }, { merge: true });
    } catch (error) {
      console.error("Chat send error:", error);
    }
  };

  const handleQuickReply = async (text: string) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'support_chats', user.uid, 'messages'), {
        text,
        sender: 'user',
        timestamp: serverTimestamp()
      });

      await setDoc(doc(db, 'support_requests', user.uid), {
        userId: user.uid,
        userEmail: user.email || 'Bilinmeyen Kullanıcı',
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
        status: 'open'
      }, { merge: true });
    } catch (error) {
      console.error("Quick reply error:", error);
    }
  };

  const quickReplies = [
    'Kart başvurusu',
    'Limit artırma',
    'Para transferi',
    'Hesap onayı'
  ];

  return (
    <div className="bg-surface text-on-surface h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <div>
              <h1 className="text-[#FDFF9D] font-bold text-lg tracking-tight">Canlı Destek</h1>
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-primary rounded-full"></span>
                <span className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">Çevrimiçi</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow overflow-y-auto p-6 space-y-4 no-scrollbar">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium leading-relaxed ${
              msg.sender === 'user' 
                ? 'bg-primary text-on-primary rounded-tr-none' 
                : 'bg-surface-container-high text-on-surface rounded-tl-none'
            }`}>
              {msg.text}
              <p className={`text-[10px] mt-1 opacity-60 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp && typeof msg.timestamp.toDate === 'function' ? msg.timestamp.toDate().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Şimdi'}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </main>

      <footer className="p-4 bg-surface-container-low border-t border-outline-variant/10">
        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
          {quickReplies.map((reply, i) => (
            <button 
              key={i} 
              onClick={() => handleQuickReply(reply)}
              className="bg-surface-container-highest px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border border-outline-variant/10 hover:bg-surface-container-high transition-colors active:scale-95"
            >
              {reply}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-surface-container-highest rounded-2xl p-2">
          <button className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors">
            <span className="material-symbols-outlined">add</span>
          </button>
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Mesajını yaz..."
            className="flex-grow bg-transparent border-none outline-none text-sm py-2 px-1"
          />
          <button 
            onClick={handleSend}
            className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${input.trim() ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
          >
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
