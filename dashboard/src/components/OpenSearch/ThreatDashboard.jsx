import React, { useEffect, useState } from 'react';
import { getTelemetry } from '../../services/api';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { Shield, Cpu, AlertTriangle, CheckCircle, Activity, Server } from 'lucide-react';

// Cyberpunk palette matching the rest of the dashboard
const FAMILY_COLORS = {
  Ransomware: '#ef4444',
  Trojan:     '#f97316',
  Worm:       '#eab308',
  Adware:     '#a78bfa',
  Benign:     '#22c55e',
};
const PIE_COLORS = Object.values(FAMILY_COLORS);

const verdictBadge = (verdict) => {
  if (verdict === 'MALICIOUS') return 'bg-cyber-danger/20 text-cyber-danger border-cyber-danger/40';
  if (verdict === 'SUSPICIOUS') return 'bg-cyber-warning/20 text-cyber-warning border-cyber-warning/40';
  return 'bg-cyber-success/20 text-cyber-success border-cyber-success/40';
};

const familyBadge = (family) => {
  if (family === 'Ransomware') return 'bg-red-500/20 text-red-400 border-red-500/40';
  if (family === 'Trojan')     return 'bg-orange-500/20 text-orange-400 border-orange-500/40';
  if (family === 'Worm')       return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40';
  if (family === 'Adware')     return 'bg-purple-500/20 text-purple-400 border-purple-500/40';
  return 'bg-cyber-success/20 text-cyber-success border-cyber-success/40';
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-cyber-900 border border-cyber-700 rounded-lg p-3 text-xs font-mono shadow-xl">
        <p className="text-cyber-accent mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>{p.name}: <span className="text-white font-bold">{p.value}</span></p>
        ))}
      </div>
    );
  }
  return null;
};

const ThreatDashboard = () => {
  const [telemetry, setTelemetry] = useState([]);
  const [stats, setStats] = useState({ total: 0, malicious: 0, benign: 0 });

  const fetchTelemetry = async () => {
    const query = {
      size: 50,
      sort: [{ timestamp: { order: "desc" } }]
    };
    const resData = await getTelemetry(query);
    if (resData && resData.hits) {
      const hits = resData.hits.hits.map(h => h._source);
      setTelemetry(hits);
      const total = hits.length;
      const malicious = hits.filter(h => h.verdict === 'MALICIOUS').length;
      setStats({ total, malicious, benign: total - malicious });
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 3000);
    return () => clearInterval(interval);
  }, []);

  // Chart data preparation
  const familyCount = telemetry.reduce((acc, curr) => {
    acc[curr.aiFamily] = (acc[curr.aiFamily] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.keys(familyCount).map(k => ({ name: k, value: familyCount[k] }));

  const scoreData = telemetry.slice(0, 12).map(t => ({
    host: t.hostName?.split('-').slice(-1)[0] || t.hostName,
    score: t.threatScore,
    entropy: parseFloat(t.entropy?.toFixed(2) || 0)
  }));

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'TOTAL EVENTS ANALYZED', value: stats.total, icon: Cpu, color: 'text-cyber-accent', border: 'border-cyber-accent/30', glow: 'from-cyber-accent/10' },
          { title: 'MALICIOUS DETECTED',    value: stats.malicious, icon: AlertTriangle, color: 'text-cyber-danger', border: 'border-cyber-danger/30', glow: 'from-cyber-danger/10' },
          { title: 'SUSPICIOUS / ALLOWED',  value: stats.benign, icon: CheckCircle, color: 'text-cyber-success', border: 'border-cyber-success/30', glow: 'from-cyber-success/10' },
        ].map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
            className={`relative p-5 rounded-xl border ${card.border} bg-cyber-800/20 backdrop-blur-xl overflow-hidden group hover:border-cyber-500/50 transition-all duration-500 shadow-lg`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${card.glow} to-transparent opacity-10 group-hover:opacity-20 transition-opacity duration-500`} />
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-gray-400 text-xs font-medium uppercase tracking-widest mb-2">{card.title}</h3>
                <div className={`text-4xl font-bold font-mono tracking-tight ${card.color}`}>{card.value}</div>
              </div>
              <div className={`p-3 rounded-lg bg-cyber-900 border border-cyber-700 ${card.color}`}>
                <card.icon size={22} strokeWidth={1.5} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-cyber-800/20 border border-cyber-700/50 rounded-xl p-5 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 mb-5">
            <Shield size={16} className="text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold text-cyber-100 uppercase tracking-wider">Malware Family Distribution</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} innerRadius={40} dataKey="value" paddingAngle={2}>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={FAMILY_COLORS[entry.name] || PIE_COLORS[index % PIE_COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'monospace' }} />
                <RechartsTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-cyber-800/20 border border-cyber-700/50 rounded-xl p-5 backdrop-blur-md"
        >
          <div className="flex items-center gap-2 mb-5">
            <Activity size={16} className="text-cyber-danger" />
            <h3 className="font-mono text-sm font-bold text-cyber-100 uppercase tracking-wider">Recent Machine Threat Scores</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={scoreData} barSize={18}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="host" stroke="#475569" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} />
                <YAxis stroke="#475569" tick={{ fontSize: 10, fontFamily: 'monospace', fill: '#64748b' }} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Threat Score" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="entropy" name="Entropy" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Live Telemetry Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="bg-cyber-900/20 border border-cyber-700/50 rounded-xl overflow-hidden backdrop-blur-md shadow-2xl"
      >
        {/* Table header */}
        <div className="p-4 border-b border-cyber-700/50 flex items-center justify-between bg-cyber-900/60">
          <div className="flex items-center gap-2">
            <Server size={16} className="text-cyber-accent" />
            <h3 className="font-mono text-sm font-bold text-cyber-100">REAL-TIME AGENT TELEMETRY</h3>
          </div>
          <span className="flex items-center gap-1.5 text-[10px] font-mono text-cyber-accent">
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-accent animate-pulse" />
            LIVE
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono">
            <thead>
              <tr className="border-b border-cyber-800 text-cyber-500 text-[10px] tracking-widest uppercase">
                <th className="px-4 py-3 text-left">Timestamp</th>
                <th className="px-4 py-3 text-left">Endpoint</th>
                <th className="px-4 py-3 text-left">SHA256 Hash</th>
                <th className="px-4 py-3 text-left">AI Family</th>
                <th className="px-4 py-3 text-center">Entropy</th>
                <th className="px-4 py-3 text-center">Score</th>
                <th className="px-4 py-3 text-center">Verdict</th>
              </tr>
            </thead>
            <tbody>
              {telemetry.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-cyber-600">
                    <Shield size={40} className="mx-auto mb-3 opacity-30" />
                    <p className="text-xs uppercase tracking-widest opacity-50">No telemetry events received</p>
                    <p className="text-[10px] mt-1 text-cyber-700">Run: python opensearch_telemetry_gen.py</p>
                  </td>
                </tr>
              ) : (
                telemetry.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-cyber-800/50 hover:bg-cyber-800/30 transition-colors group"
                  >
                    <td className="px-4 py-3 text-cyber-500">{new Date(row.timestamp).toLocaleTimeString()}</td>
                    <td className="px-4 py-3 text-cyber-100 font-bold">{row.hostName}</td>
                    <td className="px-4 py-3 text-cyber-600 group-hover:text-cyber-400 transition-colors">
                      {row.fileHash?.substring(0, 16)}...
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${familyBadge(row.aiFamily)}`}>
                        {row.aiFamily}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center text-cyber-300">{row.entropy}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`font-bold ${row.threatScore > 70 ? 'text-cyber-danger' : row.threatScore > 40 ? 'text-cyber-warning' : 'text-cyber-success'}`}>
                        {row.threatScore}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] border ${verdictBadge(row.verdict)}`}>
                        {row.verdict}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};

export default ThreatDashboard;
