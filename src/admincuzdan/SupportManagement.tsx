import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  User, 
  Send,
  X,
  ChevronRight,
  MoreVertical,
  History
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, serverTimestamp, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function SupportManagement() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'support_requests'), orderBy('lastMessageAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(reqData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching support requests:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const q = query(
      collection(db, 'support_chats', selectedChat.userId, 'messages'),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedChat) return;

    const text = input;
    setInput('');

    try {
      await addDoc(collection(db, 'support_chats', selectedChat.userId, 'messages'), {
        text,
        sender: 'support',
        timestamp: serverTimestamp()
      });

      // Update the request status
      const reqRef = doc(db, 'support_requests', selectedChat.id);
      await updateDoc(reqRef, {
        lastMessage: text,
        lastMessageAt: serverTimestamp(),
        status: 'replied'
      });
    } catch (error) {
      console.error("Error sending support message", error);
    }
  };

  const handleCloseTicket = async (id: string) => {
    try {
      const reqRef = doc(db, 'support_requests', id);
      await updateDoc(reqRef, { status: 'closed' });
      setSelectedChat(null);
    } catch (error) {
      console.error("Error closing ticket", error);
    }
  };

  const filteredRequests = requests.filter(req => 
    (req.userEmail?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (req.userId?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Ticket List */}
      <div className="lg:col-span-1 space-y-6 flex flex-col h-full overflow-hidden">
        <div>
          <h1 className="text-3xl font-bold mb-2">Destek Talepleri</h1>
          <p className="text-gray-500">Kullanıcılardan gelen yardım mesajlarını yönetin.</p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input 
            type="text" 
            placeholder="Kullanıcı veya e-posta ara..." 
            className="w-full bg-[#111111] border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
          {filteredRequests.map((req) => (
            <div 
              key={req.id}
              onClick={() => setSelectedChat(req)}
              className={`p-4 rounded-3xl border transition-all cursor-pointer group ${
                selectedChat?.id === req.id 
                  ? 'bg-[#FDFF9D] border-[#FDFF9D] text-black' 
                  : 'bg-[#111111] border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    selectedChat?.id === req.id ? 'bg-black/10' : 'bg-white/5'
                  }`}>
                    {req.userEmail?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-bold truncate max-w-[120px]">{req.userEmail}</span>
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  req.status === 'open' ? 'bg-red-500/10 text-red-500' : 
                  req.status === 'replied' ? 'bg-blue-500/10 text-blue-500' : 
                  'bg-gray-500/10 text-gray-500'
                }`}>
                  {req.status}
                </span>
              </div>
              <p className={`text-xs line-clamp-1 mb-2 ${selectedChat?.id === req.id ? 'text-black/70' : 'text-gray-500'}`}>
                {req.lastMessage}
              </p>
              <div className={`text-[10px] font-medium ${selectedChat?.id === req.id ? 'text-black/50' : 'text-gray-600'}`}>
                {req.lastMessageAt?.toDate?.()?.toLocaleString('tr-TR') || 'Şimdi'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="lg:col-span-2 bg-[#111111] rounded-[40px] border border-white/5 flex flex-col overflow-hidden relative">
        {selectedChat ? (
          <>
            {/* Chat Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#FDFF9D] flex items-center justify-center text-black font-bold text-xl">
                  {selectedChat.userEmail?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold">{selectedChat.userEmail}</h3>
                  <span className="text-xs text-gray-500">ID: {selectedChat.userId}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => handleCloseTicket(selectedChat.id)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-colors"
                >
                  Talebi Kapat
                </button>
                <button 
                  onClick={() => setSelectedChat(null)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'support' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] p-4 rounded-3xl text-sm font-medium leading-relaxed ${
                    msg.sender === 'support' 
                      ? 'bg-[#FDFF9D] text-black rounded-tr-none' 
                      : 'bg-white/5 text-white border border-white/5 rounded-tl-none'
                  }`}>
                    {msg.text}
                    <div className={`text-[10px] mt-2 opacity-50 ${msg.sender === 'support' ? 'text-right' : 'text-left'}`}>
                      {msg.timestamp && typeof msg.timestamp.toDate === 'function' ? msg.timestamp.toDate().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Şimdi'}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 bg-white/5 border-t border-white/5">
              <div className="flex items-center gap-4 bg-[#111111] rounded-2xl p-2 border border-white/5">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Yanıtınızı yazın..."
                  className="flex-1 bg-transparent border-none outline-none text-sm py-2 px-4"
                />
                <button 
                  type="submit"
                  disabled={!input.trim()}
                  className="w-12 h-12 bg-[#FDFF9D] text-black rounded-xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:grayscale"
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
            <div className="w-24 h-24 bg-white/5 rounded-[40px] flex items-center justify-center text-gray-600 mb-6">
              <MessageSquare size={48} />
            </div>
            <h3 className="text-2xl font-bold mb-2">Sohbet Seçin</h3>
            <p className="text-gray-500 max-w-xs">
              Yanıtlamak veya geçmişi görüntülemek için sol taraftan bir destek talebi seçin.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
