'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { fetchActiveAlerts, setAlertTriggered } from '@/lib/actions';
import { usePricePulse } from './PriceContext';
import toast, { Toaster } from 'react-hot-toast';

interface AlertContextType {
  alerts: any[];
  refreshAlerts: () => void;
}

const AlertContext = createContext<AlertContextType>({ alerts: [], refreshAlerts: () => {} });

export function AlertProvider({ children }: { children: ReactNode }) {
  const [alerts, setAlerts] = useState<any[]>([]);
  const { basePrices, pulses } = usePricePulse();

  const refreshAlerts = async () => {
    const data = await fetchActiveAlerts();
    setAlerts(data);
  };

  // جلب التنبيهات مبدئياً
  useEffect(() => {
    refreshAlerts();
  }, []);

  // فحص التنبيهات مع كل تحديث للأسعار الحية (Pulse)
  useEffect(() => {
    if (alerts.length === 0 || Object.keys(basePrices).length === 0) return;

    let hasChanges = false;

    alerts.forEach(async (item) => {
      const { alert, stock } = item;
      const base = basePrices[stock.symbol];
      if (!base) return;

      const currentPrice = base.price * (1 + (pulses[stock.symbol] || 0));
      const targetStr = alert.targetPrice.toString();
      const target = parseFloat(targetStr);

      let triggered = false;
      if (alert.condition === 'ABOVE' && currentPrice >= target) triggered = true;
      if (alert.condition === 'BELOW' && currentPrice <= target) triggered = true;

      if (triggered) {
        // 1. In-App Toast
        toast.success(`تنبيه سعري: ${stock.symbol} ${alert.condition === 'ABOVE' ? 'تجاوز' : 'نزل عن'} ${target} (${currentPrice.toFixed(2)})`, {
          duration: 8000,
          position: 'top-left',
          style: { background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--accent-blue)' },
          icon: '🔔',
        });

        // 2. Browser Push Notification (if permitted)
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('تنبيه سعري 🔔', {
            body: `سهم ${stock.nameAr} (${stock.symbol}) وصل للسعر ${currentPrice.toFixed(2)}`,
            icon: '/favicon.ico'
          });
        }

        // تحديث قاعدة البيانات حتى لا يتكرر
        await setAlertTriggered(alert.id);
        hasChanges = true;
      }
    });

    if (hasChanges) {
      refreshAlerts(); // تحديث القائمة لإزالة التنبيهات التي تم إطلاقها
    }
  }, [pulses, basePrices, alerts]);

  // طلب أذونات التنبيهات للمتصفح عند التشغيل لأول مرة
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  return (
    <AlertContext.Provider value={{ alerts, refreshAlerts }}>
      {children}
      <Toaster />
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  return useContext(AlertContext);
}
