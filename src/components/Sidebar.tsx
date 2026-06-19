import React from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  FolderLock, 
  MessageSquareLock, 
  Wallet, 
  Settings,
  LogOut,
  Puzzle,
  Activity
} from 'lucide-react';
import SADCFleetLogo from './SADCFleetLogo';

interface SidebarProps {
  activeScreen: string;
  setActiveScreen: (screen: 'dashboard' | 'marketplace' | 'documents' | 'messaging' | 'escrow' | 'extensions' | 'control') => void;
  onLogout: () => void;
}

export default function Sidebar({ activeScreen, setActiveScreen, onLogout }: SidebarProps) {
  const menuItems: { id: 'dashboard' | 'marketplace' | 'documents' | 'messaging' | 'escrow' | 'extensions' | 'control', label: string, icon: any }[] = [
    { id: 'dashboard', label: 'Consignment Board', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Logistics Marketplace', icon: Truck },
    { id: 'documents', label: 'Operational Vault', icon: FolderLock },
    { id: 'messaging', label: 'Secured Messaging', icon: MessageSquareLock },
    { id: 'escrow', label: 'Escrow Protection', icon: Wallet },
    { id: 'extensions', label: 'Extension Hub', icon: Puzzle },
    { id: 'control', label: 'Control Tower', icon: Activity },
  ];

  return (
    <aside className="w-64 bg-[#070707] border-r border-[#222] flex flex-col h-full sticky top-0">
      <div className="p-5 flex justify-start pl-4 border-b border-[#222]/40 pb-6 mb-2">
        <SADCFleetLogo size={24} variant="full" />
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveScreen(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 outline-none border-none cursor-pointer ${
              activeScreen === item.id 
                ? 'bg-[#276EF1]/10 text-[#276EF1]' 
                : 'text-zinc-550 hover:bg-zinc-900 hover:text-zinc-200'
            }`}
          >
            <item.icon className={`w-5 h-5 ${activeScreen === item.id ? 'text-[#276EF1]' : 'text-zinc-600'}`} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-[#222]">
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 mb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#276EF1]/20 flex items-center justify-center text-[#276EF1] text-xs font-bold">
              JD
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">John Driver</p>
              <p className="text-[10px] text-zinc-500 font-mono truncate">ID: SADC-882-BW</p>
            </div>
          </div>
          <div className="bg-zinc-900 h-1.5 w-full rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-[96%]" />
          </div>
          <p className="text-[9px] text-zinc-600 mt-1.5 flex justify-between">
            <span>Trust Score</span>
            <span className="text-emerald-500 font-bold">96%</span>
          </p>
        </div>

        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-500/5 transition-all outline-none border-none cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Exit Platform</span>
        </button>
      </div>
    </aside>
  );
}
