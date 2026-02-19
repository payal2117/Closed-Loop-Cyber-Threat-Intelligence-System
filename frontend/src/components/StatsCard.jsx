import React from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, icon: Icon, color = 'blue', delay = 0 }) => {
    const colorMap = {
        blue: 'text-cyber-primary border-cyber-primary/30 from-cyber-primary/10 to-transparent',
        red: 'text-cyber-danger border-cyber-danger/30 from-cyber-danger/10 to-transparent',
        green: 'text-cyber-success border-cyber-success/30 from-cyber-success/10 to-transparent',
        amber: 'text-cyber-warning border-cyber-warning/30 from-cyber-warning/10 to-transparent',
        cyan: 'text-cyber-accent border-cyber-accent/30 from-cyber-accent/10 to-transparent',
    };

    const styleClass = colorMap[color] || colorMap.blue;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: delay }}
            className={`relative p-5 rounded-xl border border-cyber-700/50 bg-cyber-800/20 backdrop-blur-xl overflow-hidden group hover:border-cyber-500/50 transition-all duration-500 shadow-lg hover:shadow-[0_0_30px_rgba(14,165,233,0.15)]`}
        >
            <div className={`absolute inset-0 bg-gradient-to-br opacity-10 group-hover:opacity-20 transition-opacity duration-500 ${styleClass}`}></div>

            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">{title}</h3>
                    <div className="text-3xl font-bold font-mono tracking-tight text-white flex items-center gap-2">
                        {value}
                        {/* Optional indicator dot */}
                        <span className={`w-2 h-2 rounded-full animate-pulse ${styleClass.split(' ')[0]}`}></span>
                    </div>
                </div>
                <div className={`p-3 rounded-lg bg-cyber-900 border border-cyber-700 ${styleClass.split(' ')[0]}`}>
                    <Icon size={24} strokeWidth={1.5} />
                </div>
            </div>

            {/* Decorative Corner */}
            <div className={`absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl ${styleClass} opacity-5 rounded-bl-3xl pointer-events-none`}></div>
        </motion.div>
    );
};

export default StatsCard;
