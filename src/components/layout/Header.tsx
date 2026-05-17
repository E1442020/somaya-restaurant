import { Bell, Globe, Moon, Sun, ChevronDown, Search, Menu } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import { useStore } from '../../store';
import { cn } from '../../lib/utils';

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { t, i18n } = useTranslation();
  const { language, setLanguage, theme, toggleTheme, branches, activeBranchId, setActiveBranch } = useStore();
  const [branchOpen, setBranchOpen] = useState(false);

  const activeBranch = branches.find((b) => b.id === activeBranchId) || branches[0];

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ar' : 'en';
    setLanguage(newLang);
    i18n.changeLanguage(newLang);
    document.documentElement.lang = newLang;
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
  };

  return (
    <header className="h-14 flex items-center justify-between px-3 sm:px-6 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md sticky top-0 z-20 gap-2">
      {/* Hamburger — mobile only */}
      <button
        onClick={onMenuClick}
        className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all flex-shrink-0"
        aria-label="Open menu"
      >
        <Menu size={20} />
      </button>

      {/* Search — hidden on mobile */}
      <div className="relative hidden sm:block">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          placeholder={t('common.search')}
          className="bg-slate-800/60 border border-slate-700/50 text-slate-300 placeholder-slate-500 rounded-xl pl-9 pr-4 py-1.5 text-sm w-56 focus:outline-none focus:ring-1 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all"
        />
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 ms-auto">
        {/* Branch Selector */}
        <div className="relative">
          <button
            onClick={() => setBranchOpen(!branchOpen)}
            className="flex items-center gap-2 px-2 sm:px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 hover:text-white hover:bg-slate-700/60 transition-all"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
            <span className="hidden sm:inline max-w-24 truncate">{activeBranch?.name}</span>
            <ChevronDown size={14} />
          </button>
          {branchOpen && (
            <div className="absolute top-full mt-1 right-0 glass-card shadow-xl w-48 py-1 z-50 animate-fade-in">
              {branches.filter((b) => b.isActive).map((branch) => (
                <button
                  key={branch.id}
                  onClick={() => { setActiveBranch(branch.id); setBranchOpen(false); }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-sm flex items-center gap-2 hover:bg-slate-700/50 transition-colors',
                    branch.id === activeBranchId ? 'text-brand-400' : 'text-slate-300'
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full flex-shrink-0', branch.id === activeBranchId ? 'bg-brand-400' : 'bg-slate-600')} />
                  {branch.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-xl bg-slate-800/60 border border-slate-700/50 text-sm text-slate-300 hover:text-white hover:bg-slate-700/60 transition-all"
          title="Toggle Language"
        >
          <Globe size={15} />
          <span className="font-medium hidden sm:inline">{language.toUpperCase()}</span>
        </button>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/60 transition-all">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>
      </div>
    </header>
  );
}
