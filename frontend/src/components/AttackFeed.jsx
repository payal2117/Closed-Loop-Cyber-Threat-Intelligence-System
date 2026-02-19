import React from 'react';
import { Terminal, Copy, ExternalLink, Shield } from 'lucide-react';

const AttackFeed = ({ logs }) => {
    return (
        <div className="bg-cyber-900/20 border border-cyber-700/50 rounded-xl overflow-hidden backdrop-blur-md h-full flex flex-col shadow-2xl relative">
            {/* Scanline effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.03),rgba(0,255,0,0.01),rgba(0,0,255,0.03))] z-0 bg-[length:100%_4px,3px_100%]"></div>

            <div className="p-4 border-b border-cyber-700/50 flex justify-between items-center bg-cyber-900/60 relative z-10">
                <div className="flex items-center gap-2">
                    <Terminal size={18} className="text-cyber-accent" />
                    <h3 className="font-mono text-sm font-bold text-cyber-100">LIVE INTERCEPTION LOG</h3>
                </div>
                <div className="flex gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-cyber-primary/20 text-cyber-primary border border-cyber-primary/30">
                        SSH
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-cyber-danger/20 text-cyber-danger border border-cyber-danger/30">
                        Active
                    </span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                {logs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-cyber-600 opacity-50">
                        <Shield size={48} className="mb-2" />
                        <p className="font-mono text-xs">NO THREATS DETECTED</p>
                    </div>
                ) : (
                    logs.map((log, index) => (
                        <div key={index} className="group p-3 rounded bg-cyber-900/40 border border-cyber-800 hover:border-cyber-600 hover:bg-cyber-800/60 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-1">
                                <span className="font-mono text-xs text-cyber-accent font-bold">
                                    {log.eventid}
                                </span>
                                <span className="text-[10px] text-cyber-600 font-mono">
                                    {new Date(log.ingested_at).toLocaleTimeString()}
                                </span>
                            </div>
                            <div className="text-xs text-gray-300 font-mono mb-1">
                                <span className="text-cyber-500">SRC:</span> {log.src_ip} <span className="text-cyber-700">➜</span> <span className="text-cyber-500">DST:</span> 2222
                            </div>
                            {log.message && (
                                <div className="text-[11px] text-cyber-400 bg-black/20 p-1.5 rounded font-mono border-l-2 border-cyber-700 truncate">
                                    {log.message}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default AttackFeed;
