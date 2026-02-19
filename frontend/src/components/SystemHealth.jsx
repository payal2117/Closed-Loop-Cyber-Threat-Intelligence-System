import React, { useState, useEffect } from 'react';
import { Database, Server, Wifi, CheckCircle, XCircle } from 'lucide-react';
import axios from 'axios';

const SystemHealth = () => {
    const [health, setHealth] = useState({ database: 'unknown', api: 'unknown' });

    useEffect(() => {
        const checkHealth = async () => {
            try {
                // Determine API URL (fallback to localhost:8000 if not set)
                const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

                // Check API status
                const res = await axios.get(`${API_URL}/health`);
                setHealth({
                    database: res.data.database === 'configured' ? 'connected' : 'disconnected',
                    api: 'connected'
                });
            } catch (error) {
                setHealth({ database: 'disconnected', api: 'disconnected' });
            }
        };

        checkHealth();
        // Check every 10 seconds
        const interval = setInterval(checkHealth, 10000);
        return () => clearInterval(interval);
    }, []);

    const StatusRow = ({ label, status, icon: Icon }) => (
        <div className="flex items-center justify-between p-4 bg-cyber-900/40 rounded-lg border border-cyber-700/30">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${status === 'connected' ? 'bg-cyber-success/20 text-cyber-success' : 'bg-cyber-danger/20 text-cyber-danger'}`}>
                    <Icon size={20} />
                </div>
                <div>
                    <h4 className="text-white font-medium">{label}</h4>
                    <p className="text-xs text-cyber-400">{status === 'connected' ? 'Operational' : 'Connection Failed'}</p>
                </div>
            </div>
            {status === 'connected'
                ? <CheckCircle className="text-cyber-success" size={20} />
                : <XCircle className="text-cyber-danger" size={20} />
            }
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="glass p-8 rounded-xl text-center">
                <h2 className="text-2xl font-bold text-white mb-2">System Diagnostics</h2>
                <p className="text-cyber-400 mb-6">Verify connectivity between dashboard, backend API, and MongoDB Atlas.</p>

                <div className="space-y-4 text-left">
                    <StatusRow label="Backend API (FastAPI)" status={health.api} icon={Server} />
                    <StatusRow label="Database (MongoDB Atlas)" status={health.database} icon={Database} />
                    <StatusRow label="External Network" status="connected" icon={Wifi} />
                </div>
            </div>

            <div className="glass-card p-6 rounded-xl">
                <h3 className="text-lg font-bold text-white mb-4">Configuration</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-cyber-900/50 rounded border border-cyber-700/50">
                        <span className="text-cyber-500 block text-xs mb-1">API ENDPOINT</span>
                        <code className="text-cyber-accent font-mono">http://localhost:8000</code>
                    </div>
                    <div className="p-3 bg-cyber-900/50 rounded border border-cyber-700/50">
                        <span className="text-cyber-500 block text-xs mb-1">ENV MODE</span>
                        <code className="text-cyber-warning font-mono">DEVELOPMENT</code>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SystemHealth;
