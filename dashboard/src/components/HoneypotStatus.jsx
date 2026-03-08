import React from 'react';
import { Server, ShieldCheck, Activity, Cpu, HardDrive } from 'lucide-react';

const SensorCard = ({ name, type, status, uptime, cpu, memory, icon: Icon }) => (
    <div className="glass-card p-6 rounded-xl relative overflow-hidden group">
        <div className={`absolute top-0 right-0 p-3 ${status === 'Online' ? 'text-cyber-success' : 'text-cyber-danger'}`}>
            <Activity size={20} className={status === 'Online' ? 'animate-pulse' : ''} />
        </div>

        <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-lg bg-cyber-900/50 flex items-center justify-center border border-cyber-700/50 group-hover:border-cyber-primary/50 transition-colors">
                <Icon size={24} className="text-cyber-primary" />
            </div>
            <div>
                <h3 className="text-lg font-bold text-white font-mono">{name}</h3>
                <p className="text-xs text-cyber-400 font-mono uppercase">{type} • {status}</p>
            </div>
        </div>

        <div className="space-y-4">
            <div>
                <div className="flex justify-between text-xs font-mono text-cyber-400 mb-1">
                    <span>CPU USAGE</span>
                    <span>{cpu}%</span>
                </div>
                <div className="h-1.5 bg-cyber-900 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-primary transition-all duration-1000" style={{ width: `${cpu}%` }}></div>
                </div>
            </div>

            <div>
                <div className="flex justify-between text-xs font-mono text-cyber-400 mb-1">
                    <span>MEMORY</span>
                    <span>{memory}%</span>
                </div>
                <div className="h-1.5 bg-cyber-900 rounded-full overflow-hidden">
                    <div className="h-full bg-cyber-secondary transition-all duration-1000" style={{ width: `${memory}%` }}></div>
                </div>
            </div>
        </div>

        <div className="mt-6 pt-4 border-t border-cyber-700/30 flex justify-between items-center text-xs font-mono">
            <span className="text-cyber-600">UPTIME</span>
            <span className="text-cyber-300">{uptime}</span>
        </div>
    </div>
);

const HoneypotStatus = () => {
    return (
        <div className="space-y-6">
            <div className="glass p-6 rounded-xl flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-1">Sensor Fleet Status</h2>
                    <p className="text-cyber-400 text-sm">Real-time telemetry from deployed honeypot nodes.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-cyber-primary/20 border border-cyber-primary/50 text-cyber-primary text-sm font-mono rounded hover:bg-cyber-primary/30 transition">
                        DEPLOY NEW NODE
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SensorCard
                    name="ALPHA-NODE-01"
                    type="SSH / Telnet (Cowrie)"
                    status="Online"
                    uptime="14d 2h 12m"
                    cpu={45}
                    memory={62}
                    icon={Server}
                />
                <SensorCard
                    name="BETA-NODE-02"
                    type="SMB / MSSQL (Dionaea)"
                    status="Online"
                    uptime="14d 1h 55m"
                    cpu={28}
                    memory={41}
                    icon={HardDrive}
                />
                <SensorCard
                    name="GAMMA-NODE-03"
                    type="Web Trap (Glastopf)"
                    status="Offline"
                    uptime="--"
                    cpu={0}
                    memory={0}
                    icon={ShieldCheck}
                />
            </div>

            {/* Terminal View Placeholder */}
            <div className="glass-card rounded-xl p-4 font-mono text-xs overflow-hidden">
                <div className="flex gap-2 mb-2 pb-2 border-b border-cyber-700/30 text-cyber-500 uppercase tracking-widest">
                    <Activity size={14} /> System Logs
                </div>
                <div className="space-y-1 text-cyber-300 opacity-80">
                    <p><span className="text-cyber-primary">[18:02:11]</span> NODE-01: Heartbeat received. Latency: 42ms</p>
                    <p><span className="text-cyber-primary">[18:02:15]</span> NODE-02: Heartbeat received. Latency: 38ms</p>
                    <p><span className="text-cyber-danger">[18:02:22]</span> NODE-03: Connection timeout. Retrying...</p>
                    <p><span className="text-cyber-primary">[18:02:24]</span> NODE-01: New session verified. Source: 192.168.1.105</p>
                </div>
            </div>
        </div>
    );
};

export default HoneypotStatus;
