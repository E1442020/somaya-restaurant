import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { Layout } from './components/layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { Orders } from './pages/Orders';
import { Kitchen } from './pages/Kitchen';
import { Menu } from './pages/Menu';
import { Branches } from './pages/Branches';
import { Customers } from './pages/Customers';
import { Coupons } from './pages/Coupons';
import { Analytics } from './pages/Analytics';
import { QRMenu } from './pages/QRMenu';
import { Settings } from './pages/Settings';
import { useStore } from './store';

function LoadingScreen() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 rounded-2xl bg-brand-500/20 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
      <p className="text-slate-400 text-sm">Loading RestoPro…</p>
    </div>
  );
}

export default function App() {
  const { language, theme, isLoaded, loadData } = useStore();

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!isLoaded) return <LoadingScreen />;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="kitchen" element={<Kitchen />} />
          <Route path="menu" element={<Menu />} />
          <Route path="branches" element={<Branches />} />
          <Route path="customers" element={<Customers />} />
          <Route path="coupons" element={<Coupons />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="qrmenu" element={<QRMenu />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
