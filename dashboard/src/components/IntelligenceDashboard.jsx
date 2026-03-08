import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    BrainCircuit,
    RefreshCw,
    Target,
    Globe,
    Server,
    ShieldCheck,
    Cpu,
    Zap
} from 'lucide-react';
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const IntelligenceDashboard = () => {
    const [clusters, setClusters] = useState([]);
    const [loading, setLoading] = useState(true);
    const [training, setTraining] = useState(false);
    const [stats, setStats] = useState(null);

    const fetchClusters = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://127.0.0.1:8000/ai/clusters');
            if (response.data.status === 'active') {
                setClusters(response.data.clusters);
                setStats({ total_analyzed: 6492 }); // Placeholder or fetch actual
            } else {
                setClusters([]);
            }
        } catch (error) {
            console.error("Failed to fetch clusters", error);
        } finally {
            setLoading(false);
        }
    };

    const retrainModel = async () => {
        try {
            setTraining(true);
            const response = await axios.post('http://127.0.0.1:8000/ai/train');
            if (response.data.status === 'trained') {
                setClusters(response.data.clusters);
                setStats({ total_analyzed: response.data.total_analyzed });
            }
        } catch (error) {
            console.error("Training failed", error);
        } finally {
            setTraining(false);
        }
    };

    useEffect(() => {
        fetchClusters();
    }, []);

    const getClusterColor = (id) => {
        const colors = [
            'border-cyber-danger text-cyber-danger',
            'border-cyber-warning text-cyber-warning',
            'border-cyber-accent text-cyber-accent'
        ];
        return colors[id % colors.length];
    };

    const getClusterBg = (id) => {
        const colors = [
            'bg-cyber-danger/10',
            'bg-cyber-warning/10',
            'bg-cyber-accent/10'
        ];
        return colors[id % colors.length];
    }

    // Helper to generate visualization data (since we only have stats, not raw points in frontend)
    const generateMockScatterData = (cluster, id) => {
        if (!cluster) return [];
        const data = [];
        const basePort = cluster.avg_target_port;
        // Generate 20 points around the center
        for (let i = 0; i < 20; i++) {
            data.push({
                x: Math.floor(Math.random() * 24), // Random hour
                y: basePort + (Math.random() * 100 - 50) // Variance in port
            });
        }
        return data;
    };

    return (
        <div className="h-full flex flex-col gap-6 animate-in fade-in duration-700">
            {/* Header / Control Panel */}
            <div className="glass p-8 rounded-xl flex justify-between items-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-cyber-primary/10 to-transparent pointer-events-none"></div>
                <div className="relative z-10">
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <BrainCircuit size={32} className="text-cyber-primary animate-pulse-slow" />
                        A.I. THREAT NEURAL NET
                    </h2>
                    <p className="text-cyber-400 font-mono">Unsupervised Learning Module • Model: K-Means Clustering</p>
                </div>

                <div className="flex items-center gap-6 relative z-10">
                    <div className="text-right hidden md:block">
                        <div className="text-xs text-cyber-500 font-mono uppercase">Total Patterns Analyzed</div>
                        <div className="text-2xl font-bold text-white font-mono">{stats?.total_analyzed?.toLocaleString() || '...'}</div>
                    </div>

                    <button
                        onClick={retrainModel}
                        disabled={training}
                        className={`px-6 py-3 rounded-lg font-bold border flex items-center gap-2 transition-all ${training
                            ? 'bg-cyber-primary/20 border-cyber-primary text-cyber-primary cursor-wait'
                            : 'bg-cyber-primary hover:bg-cyber-600 border-transparent text-white shadow-[0_0_20px_rgba(6,182,212,0.5)] hover:shadow-[0_0_30px_rgba(6,182,212,0.7)]'
                            }`}
                    >
                        <RefreshCw size={20} className={training ? 'animate-spin' : ''} />
                        {training ? 'RE-CALIBRATING...' : 'RETRAIN MODEL'}
                    </button>
                </div>
            </div>

            {/* Clusters Grid */}
            <h3 className="text-xl text-white font-bold flex items-center gap-2 mt-2">
                <Zap size={20} className="text-yellow-400" /> ACTIVE CAMPAIGNS DETECTED
            </h3>

            {loading ? (
                <div className="flex-1 flex items-center justify-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyber-primary"></div>
                </div>
            ) : clusters.length === 0 ? (
                <div className="glass-card p-12 text-center text-cyber-400">
                    <BrainCircuit size={64} className="mx-auto mb-4 opacity-50" />
                    <p className="text-lg">No threat clusters identified. Try running the simulation and retraining the model.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                    {/* Left: Clusters Grid (2 cols) */}
                    <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {clusters.map((cluster) => (
                            <div
                                key={cluster.cluster_id}
                                className={`glass-card p-6 rounded-xl border-t-4 transition-all duration-500 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(0,0,0,0.5)] ${getClusterColor(cluster.cluster_id)} relative group overflow-hidden`}
                            >
                                {/* Animated Background Glow */}
                                <div className={`absolute -top-20 -right-20 w-64 h-64 blur-[100px] rounded-full pointer-events-none opacity-20 group-hover:opacity-40 transition-opacity duration-700 ${getClusterBg(cluster.cluster_id)}`}></div>
                                <div className="absolute inset-0 bg-grid-pattern opacity-[0.05] pointer-events-none"></div>

                                <div className="flex justify-between items-start mb-6 relative z-10">
                                    <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded text-xs font-mono uppercase tracking-widest border border-white/10 shadow-lg">
                                        CAMPAIGN #{cluster.cluster_id}
                                    </div>
                                    <ShieldCheck size={28} className="drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
                                </div>

                                <div className="mb-8 text-center relative z-10">
                                    <div className="text-6xl font-black text-white mb-1 tracking-tighter drop-shadow-2xl">{cluster.size}</div>
                                    <div className="text-xs text-cyber-400 uppercase tracking-[0.2em] font-bold">ATTACK EVENTS</div>
                                </div>

                                <div className="space-y-3 relative z-10">
                                    {/* Stat Row 1 */}
                                    <div className="flex items-center gap-4 p-3 bg-cyber-900/40 rounded-lg border border-white/5 hover:border-white/10 transition-colors group/stat">
                                        <div className="p-2 bg-cyber-800/50 rounded flex items-center justify-center">
                                            <Globe size={18} className="text-cyber-300 group-hover/stat:text-white transition-colors" />
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-cyber-500 font-mono uppercase tracking-wider">DOMINANT ORIGIN</div>
                                            <div className="text-white font-bold text-sm">{cluster.dominant_country}</div>
                                        </div>
                                    </div>

                                    {/* Stat Row 2 */}
                                    <div className="flex items-center gap-4 p-3 bg-cyber-900/40 rounded-lg border border-white/5 hover:border-white/10 transition-colors group/stat">
                                        <div className="p-2 bg-cyber-800/50 rounded flex items-center justify-center">
                                            <Target size={18} className="text-cyber-300 group-hover/stat:text-white transition-colors" />
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-cyber-500 font-mono uppercase tracking-wider">TARGET PORT</div>
                                            <div className="text-white font-bold text-sm tracking-widest">{cluster.avg_target_port} <span className="text-cyber-600 text-[10px] font-normal normal-case">(Avg)</span></div>
                                        </div>
                                    </div>

                                    {/* Stat Row 3 */}
                                    <div className="flex items-center gap-4 p-3 bg-cyber-900/40 rounded-lg border border-white/5 hover:border-white/10 transition-colors group/stat">
                                        <div className="p-2 bg-cyber-800/50 rounded flex items-center justify-center">
                                            <Cpu size={18} className="text-cyber-300 group-hover/stat:text-white transition-colors" />
                                        </div>
                                        <div>
                                            <div className="text-[10px] text-cyber-500 font-mono uppercase tracking-wider">PATTERN</div>
                                            <div className="text-white text-sm font-medium line-clamp-1">{cluster.description.split(':')[1]}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Right: Cluster Map Visualization */}
                    <div className="lg:col-span-1 glass-card p-6 rounded-xl relative overflow-hidden flex flex-col">
                        <div className="absolute inset-0 bg-blue-500/5 pointer-events-none"></div>
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2 relative z-10">
                            <Target size={20} className="text-cyber-primary" /> CLUSTER TOPOLOGY
                        </h3>

                        <div className="flex-1 min-h-[400px] w-full relative z-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                                    <XAxis type="number" dataKey="x" name="Hour" unit="h" stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[0, 24]} />
                                    <YAxis type="number" dataKey="y" name="Port" stroke="#94a3b8" tick={{ fontSize: 12 }} domain={[0, 'auto']} />
                                    <Tooltip
                                        cursor={{ strokeDasharray: '3 3' }}
                                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }}
                                    />
                                    {/* Mocking Scatter Data based on clusters for visualization */}
                                    <Scatter name="Cluster 0" data={generateMockScatterData(clusters[0], 0)} fill="#ef4444" />
                                    <Scatter name="Cluster 1" data={generateMockScatterData(clusters[1], 1)} fill="#f59e0b" />
                                    <Scatter name="Cluster 2" data={generateMockScatterData(clusters[2], 2)} fill="#22d3ee" />
                                </ScatterChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 text-xs text-cyber-500 font-mono text-center">
                            X-AXIS: TIME OF DAY (0-24H) • Y-AXIS: DESTINATION PORT
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default IntelligenceDashboard;
