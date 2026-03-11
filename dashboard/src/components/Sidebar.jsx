import React from 'react';
import { LayoutDashboard, Globe, ShieldAlert, Activity, Database, Settings, Terminal, Bug, PieChart } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
    const menuItems = [
        { icon: LayoutDashboard, label: 'Overview' },
        { icon: PieChart, label: 'Enterprise Analytics' },
        { icon: Globe, label: 'Global Map' },
        { icon: ShieldAlert, label: 'Threat Feed' },
        { icon: Bug, label: 'Sandbox' },
        { icon: Database, label: 'Intelligence' },
        { icon: Terminal, label: 'Honeypots' },
        { icon: Settings, label: 'System' },
    ];

    return (
        <div className="w-64 h-screen bg-cyber-900/80 backdrop-blur-xl border-r border-cyber-700/50 flex flex-col fixed left-0 top-0 z-50 shadow-2xl">
            {/* Brand */}
            <div className="p-6 border-b border-cyber-700/50 flex items-center gap-3 bg-cyber-900/50">
                <div className="w-10 h-10 bg-cyber-primary/10 rounded-lg flex items-center justify-center border border-cyber-primary/30 shadow-[0_0_10px_rgba(14,165,233,0.2)]">
                    <Activity className="text-cyber-primary" size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-bold font-mono tracking-tighter text-white drop-shadow-sm">SENTINEL<span className="text-cyber-accent">.AI</span></h1>
                    <p className="text-[10px] text-cyber-500 font-mono tracking-widest uppercase">Threat Intel</p>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
                {menuItems.map((item, index) => (
                    <button
                        key={index}
                        onClick={() => setActiveTab(item.label)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${activeTab === item.label
                            ? 'bg-gradient-to-r from-cyber-800/90 to-cyber-800/40 text-cyber-accent border-l-2 border-cyber-accent shadow-[0_0_20px_rgba(34,211,238,0.15)] backdrop-blur-sm'
                            : 'text-cyber-400 hover:bg-cyber-800/30 hover:text-cyber-200 hover:translate-x-1'
                            }`}
                    >
                        <item.icon size={20} className={activeTab === item.label ? 'text-cyber-accent' : 'group-hover:text-white'} />
                        <span className="font-medium text-sm">{item.label}</span>
                    </button>
                ))}
            </nav>

            {/* Status Footer */}
            <div className="p-4 border-t border-cyber-800">
                <div className="flex items-center gap-3 bg-cyber-950 p-3 rounded border border-cyber-800">
                    <div className="w-2 h-2 rounded-full bg-cyber-success animate-pulse"></div>
                    <div className="flex-1">
                        <p className="text-xs text-cyber-400 font-mono">SYSTEM ONLINE</p>
                        <p className="text-[10px] text-cyber-600">v1.0.2 Stable</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sidebar;
