import React from 'react';
import { Construction } from 'lucide-react';

const Placeholder = ({ title, description }) => {
    return (
        <div className="h-full w-full flex flex-col items-center justify-center bg-cyber-800/30 border border-cyber-700/50 rounded-xl p-8 backdrop-blur-sm">
            <div className="w-16 h-16 bg-cyber-900/50 rounded-full flex items-center justify-center border border-cyber-700 mb-4 animate-pulse">
                <Construction className="text-cyber-warning" size={32} />
            </div>
            <h3 className="text-xl font-bold text-white font-mono mb-2">{title}</h3>
            <p className="text-cyber-400 text-center max-w-md">{description}</p>
            <div className="mt-6 px-4 py-2 bg-cyber-900/80 rounded border border-cyber-700 text-xs font-mono text-cyber-600">
                DEV_STATUS: PENDING_IMPLEMENTATION
            </div>
        </div>
    );
};

export default Placeholder;
