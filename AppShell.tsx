import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { ADMIN_EMAIL } from '@/lib/types';
import { formatBDT } from '@/lib/format';
import Lobby from '@/screens/Lobby';
import WalletScreen from '@/screens/WalletScreen';
import MyMatchesScreen from '@/screens/MyMatchesScreen';
import ReferScreen from '@/screens/ReferScreen';
import SupportScreen from '@/screens/SupportScreen';
import AdminPanel from '@/screens/AdminPanel';
import AuthScreen from '@/screens/AuthScreen';
import BannedScreen from '@/screens/BannedScreen';
import { Home, Wallet, Ticket, Gift, Headset, LogOut, ShieldCheck, Copy, Check, Loader2 } from 'lucide-react';

type Tab = 'lobby' | 'wallet' | 'matches' | 'refer' | 'support' | 'admin' | 'profile';

export default function AppShell() {
  const { session, profile, loading, signOut } = useAuth();
  const [tab, setTab] = useState<Tab>('lobby');
  const [copied, setCopied] = useState(false);

  // Support deep link /?ref=CODE — prefill handled on the auth screen via URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === '1') setTab('admin');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  // Banned users see only the ban screen — no app features are reachable
  if (profile?.account_status === 'banned' && !profile.is_admin) {
    return <BannedScreen />;
  }

  // Session exists but profile still loading/repairing - show a spinner instead of crashing
  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
        <p className="text-slate-500 text-sm">Setting up your account…</p>
      </div>
    );
  }

  const titles: Record<Tab, string> = {
    lobby: 'Lobby', wallet: 'Wallet', matches: 'My Matches',
    refer: 'Refer & Earn', support: 'Support', admin: 'Admin Panel', profile: 'Profile',
  };

  const navItems: [Tab, string, typeof Home][] = [
    ['lobby', 'Lobby', Home],
    ['matches', 'Matches', Ticket],
    ['wallet', 'Wallet', Wallet],
    ['refer', 'Refer', Gift],
    ['support', 'Support', Headset],
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800/80">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <button type="button" onClick={() => setTab('profile')} className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-lg shrink-0">
              🎲
            </div>
            <div className="text-left min-w-0">
              <p className="text-xs text-slate-400 -mb-0.5">Ludo Game BD</p>
              <p className="text-sm font-bold text-white truncate">{profile.display_name}</p>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setTab('wallet')}
            className="flex items-center gap-1.5 bg-slate-900 border border-emerald-700/50 text-emerald-400 text-sm font-bold px-3.5 py-1.5 rounded-full"
          >
            {formatBDT(profile.balance_bdt)}
            <span className="text-emerald-500 text-xs">+</span>
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-lg mx-auto px-4 py-4 pb-24">
        {tab === 'lobby' && <Lobby onNavigate={(t) => setTab(t)} />}
        {tab === 'wallet' && <WalletScreen />}
        {tab === 'matches' && <MyMatchesScreen />}
        {tab === 'refer' && <ReferScreen />}
        {tab === 'support' && <SupportScreen />}
        {tab === 'admin' && <AdminPanel />}
        {tab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-center">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-3xl">
                🎲
              </div>
              <h2 className="text-white font-bold text-lg mt-3">{profile.display_name}</h2>
              <p className="text-slate-500 text-xs">{profile.email}</p>
              <div className="mt-4 bg-slate-800 rounded-xl px-4 py-3">
                <p className="text-[11px] text-slate-400">Wallet Balance</p>
                <p className="text-2xl font-black text-emerald-400">{formatBDT(profile.balance_bdt)}</p>
              </div>
            </div>

            {profile.email === ADMIN_EMAIL && (
              <button
                type="button"
                onClick={() => setTab('admin')}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 text-amber-400 font-semibold py-3 rounded-xl text-sm"
              >
                <ShieldCheck size={16} /> Open Admin Panel
              </button>
            )}

            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(profile.referral_code);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 text-white font-semibold py-3 rounded-xl text-sm"
            >
              {copied ? <Check size={15} className="text-emerald-400" /> : <Copy size={15} />}
              Referral Code: <span className="tracking-widest text-emerald-400">{profile.referral_code}</span>
            </button>

            <button
              type="button"
              onClick={() => signOut()}
              className="w-full flex items-center justify-center gap-2 bg-rose-950/50 border border-rose-900/50 text-rose-400 font-semibold py-3 rounded-xl text-sm hover:bg-rose-900/40"
            >
              <LogOut size={15} /> Log Out
            </button>
          </div>
        )}
      </main>

      {/* Bottom nav — no Admin button visible */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur border-t border-slate-800/80">
        <div className="max-w-lg mx-auto grid grid-cols-5">
          {navItems.map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
                tab === key || (tab === 'profile' && key === 'lobby') ? 'text-emerald-400' : 'text-slate-500'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
