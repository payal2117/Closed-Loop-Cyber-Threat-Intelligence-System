import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import StatsCard from './components/StatsCard';
import AttackFeed from './components/AttackFeed';
import GlobalMap from './components/GlobalMap';
import Placeholder from './components/Placeholder';
import HoneypotStatus from './components/HoneypotStatus';
import SystemHealth from './components/SystemHealth';
import { getStats } from './services/api';
import { Shield, Users, Activity, Crosshair } from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [stats, setStats] = useState({
    total_attacks_captured: 0,
    recent_logs: []
  });

  // Poll for data every 2 seconds
  useEffect(() => {
    const fetchData = async () => {
      const data = await getStats();
      if (data) {
        setStats(data);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'Overview':
        return (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="TOTAL INTERCEPTIONS"
                value={stats.total_attacks_captured.toLocaleString()}
                icon={Crosshair}
                color="danger"
                delay={0.1}
              />
              <StatsCard
                title="ACTIVE SESSIONS"
                value="12"
                icon={Activity}
                color="accent"
                delay={0.2}
              />
              <StatsCard
                title="UNIQUE ATTACKERS"
                value="8"
                icon={Users}
                color="warning"
                delay={0.3}
              />
              <StatsCard
                title="SYSTEM HEALTH"
                value="98%"
                icon={Shield}
                color="success"
                delay={0.4}
              />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px]">
              {/* Map Section */}
              <div className="lg:col-span-2 bg-cyber-800/30 rounded-xl p-1 relative overflow-hidden backdrop-blur-sm group h-full">
                <GlobalMap attacks={stats.recent_logs || []} />
              </div>

              {/* Attack Feed */}
              <div className="lg:col-span-1 h-full">
                <AttackFeed logs={stats.recent_logs || []} />
              </div>
            </div>
          </>
        );
      case 'Global Map':
        return (
          <div className="h-[calc(100vh-140px)] bg-cyber-800/30 rounded-xl p-1 relative overflow-hidden backdrop-blur-sm">
            <GlobalMap attacks={stats.recent_logs || []} />
          </div>
        );
      case 'Threat Feed':
        return (
          <div className="h-[calc(100vh-140px)]">
            <AttackFeed logs={stats.recent_logs || []} />
          </div>
        );
      case 'Intelligence':
        return <Placeholder title="Threat Intelligence" description="AI-driven analysis module. This will classify malware families and clustering patterns." />;
      case 'Honeypots':
        return <HoneypotStatus />;
      case 'System':
        return <SystemHealth />;
      default:
        return <Placeholder title="Unknown Module" description="This module is not yet implemented." />;
    }
  };

  return (
    <div className="flex bg-cyber-900 min-h-screen text-gray-100 font-sans selection:bg-cyber-primary selection:text-white relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-[0.15] pointer-events-none z-0"></div>

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 ml-64 p-8 relative z-10">
        {/* Header */}
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-bold text-white tracking-tight mb-2">{activeTab}</h2>
            <p className="text-cyber-400 font-mono text-sm">Real-time Threat Monitoring • Sensor Node: <span className="text-cyber-accent">ALPHA-1</span></p>
          </div>
          <div className="flex gap-4">
            <button className="px-4 py-2 bg-cyber-800 border border-cyber-600 rounded hover:bg-cyber-700 transition text-sm font-mono text-cyber-300">
              EXPORT REPORT
            </button>
            <button className="px-4 py-2 bg-cyber-primary/10 border border-cyber-primary/50 text-cyber-primary rounded hover:bg-cyber-primary/20 transition text-sm font-mono animate-pulse-slow">
              LIVE MODE
            </button>
          </div>
        </header>

        {renderContent()}
      </main>
    </div>
  );
}

export default App;
