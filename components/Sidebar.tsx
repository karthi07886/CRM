import React from 'react';

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

const NavItem = ({ icon, label, active = false, onClick }: NavItemProps) => (
  <div
    onClick={onClick}
    className={`flex flex-col items-center py-4 cursor-pointer transition-all duration-200 group relative ${active ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}
  >
    {active && <div className="absolute right-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-l-full shadow-[0_0_10px_rgba(79,70,229,0.4)]" />}
    <div className={`${active ? 'text-indigo-600 scale-110' : 'text-slate-400 group-hover:text-indigo-400 group-hover:scale-110'} transition-transform`}>
      {icon}
    </div>
    <span className={`text-[10px] mt-1.5 font-bold tracking-tight uppercase ${active ? 'text-indigo-600' : 'text-slate-500 group-hover:text-indigo-400'}`}>{label}</span>
  </div>
);

export const Sidebar: React.FC<{
  currentView: string;
  onViewChange: (view: string) => void
}> = ({ currentView, onViewChange }) => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-20 bg-white border-r border-slate-200 flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-4 flex justify-center mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-lg shadow-indigo-200">
          C
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        <NavItem
          active={currentView === 'home'}
          label="Home"
          onClick={() => onViewChange('home')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>}
        />
        <NavItem
          active={currentView === 'accounts'}
          label="Accounts"
          onClick={() => onViewChange('accounts')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
        />
        <NavItem
          active={currentView === 'pipelines'}
          label="Deals"
          onClick={() => onViewChange('deals')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
        />
        <NavItem
          active={currentView === 'leads'}
          label="Leads"
          onClick={() => onViewChange('leads')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>}
        />
        <NavItem
          active={currentView === 'applications'}
          label="Applications"
          onClick={() => onViewChange('applications')}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
        />
      </nav>

      <div className="mt-auto border-t border-slate-100">
        <NavItem
          label="Logout"
          onClick={async () => {
            if (window.confirm('Are you sure you want to log out?')) {
              try {
                await fetch('/api/users/logout', { method: 'POST' });
                window.location.reload();
              } catch (err) {
                console.error('Logout failed');
              }
            }
          }}
          icon={<svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>}
        />
      </div>
    </aside>
  );
};

