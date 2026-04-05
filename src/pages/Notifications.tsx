import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc, writeBatch } from 'firebase/firestore';
import { db } from '../firebase';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'payment' | 'offer' | 'security' | 'info' | 'request';
  read: boolean;
  createdAt: any;
  amount?: number;
  requesterUid?: string;
  requesterName?: string;
  description?: string;
}

export default function Notifications() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetched: Notification[] = [];
      querySnapshot.forEach((doc) => {
        fetched.push({ id: doc.id, ...doc.data() } as Notification);
      });
      setNotifications(fetched);
      setLoading(false);
    }, (error) => {
      console.error('Notifications Error:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const markAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.read);
    if (unread.length === 0) return;

    const batch = writeBatch(db);
    unread.forEach(n => {
      batch.update(doc(db, 'notifications', n.id), { read: true });
    });

    try {
      await batch.commit();
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const handleAcceptRequest = (notification: Notification) => {
    navigate('/amount-entry', { 
      state: { 
        type: 'send', 
        amount: notification.amount,
        recipient: {
          uid: notification.requesterUid,
          displayName: notification.requesterName
        }
      } 
    });
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'payment': return 'payments';
      case 'offer': return 'local_offer';
      case 'security': return 'security';
      case 'request': return 'request_quote';
      default: return 'info';
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case 'payment': return 'bg-primary/10 text-primary';
      case 'offer': return 'bg-secondary/10 text-secondary';
      case 'security': return 'bg-error/10 text-error';
      case 'request': return 'bg-tertiary/10 text-tertiary';
      default: return 'bg-surface-container-highest text-on-surface-variant';
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Bildirimler</h1>
          </div>
          <button 
            onClick={markAllAsRead}
            className="text-primary text-sm font-bold uppercase tracking-widest hover:opacity-80 transition-opacity disabled:opacity-50"
            disabled={notifications.filter(n => !n.read).length === 0}
          >
            Tümünü Oku
          </button>
        </div>
      </header>

      <main className="flex-grow px-4 py-4 max-w-2xl mx-auto w-full">
        {loading ? (
          <div className="text-center py-12 text-on-surface-variant">Yükleniyor...</div>
        ) : notifications.length === 0 ? (
          <div className="text-center py-20 text-on-surface-variant">
            <span className="material-symbols-outlined text-6xl mb-4 opacity-20">notifications_off</span>
            <p className="text-sm font-medium">Henüz bir bildiriminiz yok.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notification) => (
              <div 
                key={notification.id}
                onClick={() => !notification.read && markAsRead(notification.id)}
                className={`${notification.read ? 'bg-surface-container-highest/20 opacity-70' : 'bg-surface-container-low'} p-4 rounded-xl flex gap-4 relative overflow-hidden cursor-pointer hover:bg-surface-container-high transition-colors`}
              >
                {!notification.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary"></div>}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${getIconBg(notification.type)}`}>
                  <span className="material-symbols-outlined">{getIcon(notification.type)}</span>
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-sm">{notification.title}</h3>
                    <span className="text-[10px] text-on-surface-variant font-medium">
                      {notification.createdAt && typeof notification.createdAt.toDate === 'function' ? notification.createdAt.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Az önce'}
                    </span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {notification.message}
                  </p>
                  
                  {notification.type === 'request' && (
                    <div className="mt-4 flex gap-2">
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAcceptRequest(notification);
                        }}
                        className="bg-primary text-on-primary px-4 py-2 rounded-lg text-xs font-bold active:scale-95 transition-transform"
                      >
                        Kabul Et
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.id);
                        }}
                        className="bg-surface-container-highest text-on-surface px-4 py-2 rounded-lg text-xs font-bold active:scale-95 transition-transform"
                      >
                        Reddet
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
