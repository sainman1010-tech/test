import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

export type AuditLogType = 'settings' | 'user' | 'security' | 'system' | 'transaction' | 'campaign' | 'card' | 'support' | 'verification' | 'service';

export const logAdminAction = async (
  action: string,
  details: string,
  type: AuditLogType = 'system'
) => {
  const adminEmail = localStorage.getItem('admin_username') || 'Unknown Admin';
  
  try {
    await addDoc(collection(db, 'audit_logs'), {
      action,
      details,
      type,
      adminEmail,
      timestamp: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error logging admin action:", error);
  }
};
