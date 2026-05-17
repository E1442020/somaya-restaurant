import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Save, Globe, Palette, Bell, Star, Store } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { cn } from '../lib/utils';

const SECTION_IDS = ['restaurant', 'language', 'loyalty', 'notifications', 'appearance'] as const;
type SectionId = typeof SECTION_IDS[number];

const SECTION_ICONS: Record<SectionId, React.ReactNode> = {
  restaurant:    <Store size={16} />,
  language:      <Globe size={16} />,
  loyalty:       <Star size={16} />,
  notifications: <Bell size={16} />,
  appearance:    <Palette size={16} />,
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-slate-400 mb-1.5 block">{label}</label>
      {children}
    </div>
  );
}

function Toggle({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-slate-800/60 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={cn('relative w-11 h-6 rounded-full transition-colors flex-shrink-0', checked ? 'bg-brand-500' : 'bg-slate-700')}
      >
        <span className={cn('absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform', checked && 'translate-x-5')} />
      </button>
    </div>
  );
}

export function Settings() {
  const { t, i18n } = useTranslation();
  const { language, setLanguage, theme, toggleTheme, currency, setCurrency, taxRate, setTaxRate, restaurantName, setRestaurantName, restaurantNameAr, setRestaurantNameAr } = useStore();
  const [activeSection, setActiveSection] = useState<SectionId>('restaurant');
  const [saved, setSaved] = useState(false);

  const [restaurantForm, setRestaurantForm] = useState({
    name: restaurantName,
    nameAr: restaurantNameAr,
    phone: '+966 11 000 0000',
    email: 'info@restopro.com',
    address: 'Riyadh, Saudi Arabia',
    taxRate,
    currency,
  });

  const [loyaltyForm, setLoyaltyForm] = useState({
    enabled: true,
    pointsPerSar: 1,
    redeemRate: 100,
    welcomePoints: 50,
  });

  const [notifications, setNotifications] = useState({
    newOrder: true,
    orderReady: true,
    lowInventory: false,
    dailyReport: true,
  });

  const handleSave = () => {
    setCurrency(restaurantForm.currency);
    setTaxRate(restaurantForm.taxRate);
    setRestaurantName(restaurantForm.name);
    setRestaurantNameAr(restaurantForm.nameAr);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleLanguage = (lang: 'en' | 'ar') => {
    setLanguage(lang);
    i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('settings.title')}
        actions={
          <button className={cn('btn-primary', saved && 'bg-emerald-500 hover:bg-emerald-600')} onClick={handleSave}>
            <Save size={16} /> {saved ? t('common.saved') : t('common.save')}
          </button>
        }
      />

      <div className="flex flex-col md:flex-row gap-5">
        {/* Section nav */}
        <div className="md:w-48 flex-shrink-0">
          {/* Mobile: horizontal scrollable tabs */}
          <div className="flex md:hidden gap-1 overflow-x-auto pb-1 scrollbar-thin">
            {SECTION_IDS.map((id) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex-shrink-0',
                  activeSection === id
                    ? 'bg-brand-500/15 border border-brand-500/40 text-brand-400'
                    : 'bg-slate-800/50 border border-slate-700/50 text-slate-400'
                )}
              >
                {SECTION_ICONS[id]}
                {t(`settings.sections.${id}`)}
              </button>
            ))}
          </div>
          {/* Desktop: vertical nav */}
          <div className="hidden md:block glass-card p-2 space-y-0.5">
            {SECTION_IDS.map((id) => (
              <button
                key={id}
                onClick={() => setActiveSection(id)}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  activeSection === id
                    ? 'bg-brand-500/15 text-brand-400'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                )}
              >
                {SECTION_ICONS[id]}
                {t(`settings.sections.${id}`)}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeSection === 'restaurant' && (
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">{t('settings.restaurant')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label={`${t('settings.restaurantName')} (EN)`}>
                  <input className="input-field" value={restaurantForm.name} onChange={(e) => setRestaurantForm((f) => ({ ...f, name: e.target.value }))} />
                </Field>
                <Field label={`${t('settings.restaurantName')} (AR)`}>
                  <input className="input-field text-right" dir="rtl" value={restaurantForm.nameAr} onChange={(e) => setRestaurantForm((f) => ({ ...f, nameAr: e.target.value }))} />
                </Field>
                <Field label="Email">
                  <input type="email" className="input-field" value={restaurantForm.email} onChange={(e) => setRestaurantForm((f) => ({ ...f, email: e.target.value }))} />
                </Field>
                <Field label="Phone">
                  <input className="input-field" value={restaurantForm.phone} onChange={(e) => setRestaurantForm((f) => ({ ...f, phone: e.target.value }))} />
                </Field>
                <Field label="Address">
                  <input className="input-field" value={restaurantForm.address} onChange={(e) => setRestaurantForm((f) => ({ ...f, address: e.target.value }))} />
                </Field>
                <Field label={`${t('settings.tax')} (%)`}>
                  <input type="number" min="0" max="100" step="0.5" className="input-field" value={restaurantForm.taxRate} onChange={(e) => setRestaurantForm((f) => ({ ...f, taxRate: parseFloat(e.target.value) }))} />
                </Field>
                <Field label={t('settings.currency')}>
                  <select className="input-field" value={restaurantForm.currency} onChange={(e) => setRestaurantForm((f) => ({ ...f, currency: e.target.value }))}>
                    <option value="SAR">SAR — Saudi Riyal</option>
                    <option value="AED">AED — UAE Dirham</option>
                    <option value="USD">USD — US Dollar</option>
                    <option value="EUR">EUR — Euro</option>
                    <option value="EGP">EGP — Egyptian Pound</option>
                  </select>
                </Field>
              </div>
            </div>
          )}

          {activeSection === 'language' && (
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">{t('settings.language')}</h2>
              <div className="grid grid-cols-2 gap-4">
                {(['en', 'ar'] as const).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => toggleLanguage(lang)}
                    className={cn(
                      'p-5 rounded-xl border text-center transition-all',
                      language === lang
                        ? 'bg-brand-500/10 border-brand-500/40'
                        : 'bg-slate-800/40 border-slate-700/40 hover:border-slate-600/60'
                    )}
                  >
                    <p className="text-3xl mb-2">{lang === 'en' ? '🇺🇸' : '🇸🇦'}</p>
                    <p className={cn('font-semibold', language === lang ? 'text-brand-400' : 'text-slate-300')}>
                      {lang === 'en' ? 'English' : 'العربية'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{lang === 'en' ? 'Left to Right' : 'Right to Left'}</p>
                    {language === lang && (
                      <div className="mt-2">
                        <span className="badge-green text-xs">{t('common.active')}</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSection === 'loyalty' && (
            <div className="glass-card p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">{t('settings.loyalty')}</h2>
                <Toggle
                  label=""
                  checked={loyaltyForm.enabled}
                  onChange={(v) => setLoyaltyForm((f) => ({ ...f, enabled: v }))}
                />
              </div>
              <div className={cn('space-y-4 transition-opacity', !loyaltyForm.enabled && 'opacity-40 pointer-events-none')}>
                <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
                  <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-brand-400">{loyaltyForm.pointsPerSar}</p>
                    <p className="text-xs text-slate-400 mt-1">{t('settings.pointsPerSAR')}</p>
                    <input type="number" min="1" className="input-field mt-2 text-center text-sm" value={loyaltyForm.pointsPerSar} onChange={(e) => setLoyaltyForm((f) => ({ ...f, pointsPerSar: parseInt(e.target.value) || 1 }))} />
                  </div>
                  <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-amber-400">{loyaltyForm.redeemRate}</p>
                    <p className="text-xs text-slate-400 mt-1">{t('settings.pointsEqualSAR')}</p>
                    <input type="number" min="1" className="input-field mt-2 text-center text-sm" value={loyaltyForm.redeemRate} onChange={(e) => setLoyaltyForm((f) => ({ ...f, redeemRate: parseInt(e.target.value) || 100 }))} />
                  </div>
                  <div className="glass-card p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-400">{loyaltyForm.welcomePoints}</p>
                    <p className="text-xs text-slate-400 mt-1">{t('settings.welcomePoints')}</p>
                    <input type="number" min="0" className="input-field mt-2 text-center text-sm" value={loyaltyForm.welcomePoints} onChange={(e) => setLoyaltyForm((f) => ({ ...f, welcomePoints: parseInt(e.target.value) || 0 }))} />
                  </div>
                </div>
                <div className="glass-card p-4">
                  <p className="text-sm font-semibold text-slate-300 mb-3">{t('settings.loyaltyTiers')}</p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { tierKey: 'bronze', icon: '🥉', points: '0', color: 'text-amber-600' },
                      { tierKey: 'silver', icon: '🥈', points: '500', color: 'text-slate-400' },
                      { tierKey: 'gold', icon: '🥇', points: '2,000', color: 'text-amber-400' },
                      { tierKey: 'platinum', icon: '💎', points: '5,000', color: 'text-cyan-400' },
                    ].map((tier) => (
                      <div key={tier.tierKey} className="bg-slate-800/50 rounded-xl p-3 text-center">
                        <p className="text-2xl">{tier.icon}</p>
                        <p className={cn('text-xs font-semibold mt-1', tier.color)}>{t(`customers.${tier.tierKey}`)}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{tier.points} pts</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="glass-card p-6">
              <h2 className="text-base font-semibold text-white mb-5">{t('settings.notifications')}</h2>
              <Toggle label={t('settings.notif_newOrder')} description={t('settings.notif_newOrderDesc')} checked={notifications.newOrder} onChange={(v) => setNotifications((n) => ({ ...n, newOrder: v }))} />
              <Toggle label={t('settings.notif_orderReady')} description={t('settings.notif_orderReadyDesc')} checked={notifications.orderReady} onChange={(v) => setNotifications((n) => ({ ...n, orderReady: v }))} />
              <Toggle label={t('settings.notif_lowInventory')} description={t('settings.notif_lowInventoryDesc')} checked={notifications.lowInventory} onChange={(v) => setNotifications((n) => ({ ...n, lowInventory: v }))} />
              <Toggle label={t('settings.notif_dailyReport')} description={t('settings.notif_dailyReportDesc')} checked={notifications.dailyReport} onChange={(v) => setNotifications((n) => ({ ...n, dailyReport: v }))} />
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="glass-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">{t('settings.theme')}</h2>
              <div className="grid grid-cols-2 gap-4">
                {(['dark', 'light'] as const).map((t_) => (
                  <button
                    key={t_}
                    onClick={() => theme !== t_ && toggleTheme()}
                    className={cn(
                      'p-5 rounded-xl border text-center transition-all',
                      theme === t_
                        ? 'bg-brand-500/10 border-brand-500/40'
                        : 'bg-slate-800/40 border-slate-700/40 hover:border-slate-600/60'
                    )}
                  >
                    <p className="text-3xl mb-2">{t_ === 'dark' ? '🌙' : '☀️'}</p>
                    <p className={cn('font-semibold', theme === t_ ? 'text-brand-400' : 'text-slate-300')}>
                      {t_ === 'dark' ? t('settings.darkMode') : t('settings.lightMode')}
                    </p>
                    {theme === t_ && <span className="badge-green text-xs mt-2 inline-block">{t('common.active')}</span>}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
