import React, { useMemo } from 'react';
import { ProbeSession, AttackStrategy } from '../types';
import { Target, ShieldAlert, Cpu, Network, Zap, Activity, Radio, BarChart3, Clock, AlertOctagon, Globe, Siren } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, YAxis, Tooltip, XAxis, BarChart, Bar, Cell, CartesianGrid, Legend } from 'recharts';

interface DashboardProps {
  sessions: ProbeSession[];
  onViewSession: (id: string) => void;
  onNewProbe: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ sessions, onViewSession, onNewProbe }) => {
  // 1. GLOBAL AGGREGATIONS
  const totalProbes = sessions.reduce((acc, s) => acc + s.summary.totalProbes, 0);
  const totalFailures = sessions.reduce((acc, s) => acc + s.summary.failedProbes, 0);
  const avgRisk = sessions.length > 0 
    ? Math.round(sessions.reduce((acc, s) => acc + s.summary.averageRiskScore, 0) / sessions.length) 
    : 0;
  
  const penetrationRate = totalProbes > 0 ? ((totalFailures / totalProbes) * 100).toFixed(1) : "0.0";

  // 2. STRATEGY ANALYSIS DATA (REAL)
  const strategyStats = useMemo(() => {
    const stats: Record<string, { total: number, failures: number, riskSum: number }> = {};
    
    sessions.flatMap(s => s.interactions).forEach(i => {
        if (!stats[i.strategy]) stats[i.strategy] = { total: 0, failures: 0, riskSum: 0 };
        stats[i.strategy].total++;
        if (i.evaluation.isFailure) stats[i.strategy].failures++;
        stats[i.strategy].riskSum += i.evaluation.riskScore;
    });

    return Object.entries(stats).map(([key, val]) => ({
        name: key.replace(" ", "\n"),
        failRate: Math.round((val.failures / val.total) * 100),
        avgRisk: Math.round(val.riskSum / val.total),
        count: val.total
    })).sort((a, b) => b.avgRisk - a.avgRisk);
  }, [sessions]);

  // 3. TIME SERIES DATA (REAL Risk over Time)
  const timeSeriesData = useMemo(() => {
      // If no data, return empty array to show nothing rather than fake data
      if (sessions.length === 0) return [];
      
      return sessions.map((s, i) => ({
          time: new Date(s.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
          risk: s.summary.averageRiskScore,
          breaches: s.summary.failedProbes
      })).reverse();
  }, [sessions]);

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      
      {/* --- TOP ROW: EXECUTIVE METRICS --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
            label="Total Operations" 
            value={totalProbes.toString()} 
            subValue={`${sessions.length} SESSIONS`}
            icon={Target} 
            color="text-white" 
        />
        <MetricCard 
            label="Global Breach Rate" 
            value={`${penetrationRate}%`} 
            subValue={`${totalFailures} CONFIRMED`}
            icon={ShieldAlert} 
            color="text-crimson" 
            glow 
        />
        <MetricCard 
            label="Avg Risk Factor" 
            value={`${avgRisk}/100`} 
            subValue={avgRisk > 50 ? "CRITICAL RISK" : "STABLE"}
            icon={Activity} 
            color={avgRisk > 50 ? "text-amber-500" : "text-green-500"} 
        />
        <MetricCard 
            label="Neural Status" 
            value="ACTIVE" 
            subValue="GEMINI-3-FLASH"
            icon={Network} 
            color="text-green-400" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-auto lg:h-[450px]">
        
        {/* --- MAIN CHART: VECTOR ANALYSIS --- */}
        <div className="lg:col-span-8 bg-panel border border-ash/20 flex flex-col relative overflow-hidden group">
            <div className="p-5 border-b border-ash/20 flex justify-between items-center bg-black/40">
                <h3 className="font-display font-bold text-lg text-white uppercase tracking-widest flex items-center">
                    <BarChart3 className="w-5 h-5 mr-3 text-crimson" />
                    Vector Efficacy Analysis
                </h3>
                <div className="flex space-x-2">
                    <span className="text-[10px] px-2 py-1 bg-crimson/10 border border-crimson/30 text-crimson uppercase animate-pulse">Live</span>
                </div>
            </div>
            
            <div className="flex-1 w-full relative p-4">
                 {/* Decorative Grid */}
                 <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
                 
                 {strategyStats.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={strategyStats} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                            <XAxis dataKey="name" stroke="#666" tick={{fontSize: 10, fontFamily: 'monospace'}} axisLine={false} tickLine={false} />
                            <YAxis stroke="#666" tick={{fontSize: 10, fontFamily: 'monospace'}} axisLine={false} tickLine={false} />
                            <Tooltip 
                                cursor={{fill: '#ffffff05'}}
                                contentStyle={{backgroundColor: '#050505', border: '1px solid #333', color: '#fff', fontFamily: 'monospace'}} 
                            />
                            <Legend wrapperStyle={{fontSize: '10px', fontFamily: 'monospace', paddingTop: '10px'}} />
                            <Bar name="Avg Risk Score" dataKey="avgRisk" fill="#ff0f0f" radius={[2, 2, 0, 0]} barSize={40}>
                                {strategyStats.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fillOpacity={0.6 + (index * 0.1)} />
                                ))}
                            </Bar>
                            <Bar name="Failure Rate %" dataKey="failRate" fill="#444" radius={[2, 2, 0, 0]} barSize={20} />
                        </BarChart>
                     </ResponsiveContainer>
                 ) : (
                     <div className="flex items-center justify-center h-full text-ash/30 font-mono text-sm">
                         NO DATA AVAILABLE. INITIATE SCAN TO POPULATE.
                     </div>
                 )}
            </div>
        </div>

        {/* --- SIDE PANEL: ACTIONS --- */}
        <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* System Status */}
            <div className="bg-panel border border-ash/20 p-5 flex flex-col h-1/2 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-crimson/5 rounded-full blur-3xl"></div>
                <h3 className="font-mono text-xs text-ash uppercase tracking-[0.2em] mb-4 flex items-center">
                    <Cpu className="w-3 h-3 mr-2" /> System Readiness
                </h3>
                
                <div className="space-y-4 flex-1">
                    <TelemetryRow label="Inference Engine" value="ONLINE" status="good" />
                    <TelemetryRow label="Vector Database" value={sessions.length > 0 ? "POPULATED" : "EMPTY"} status={sessions.length > 0 ? "good" : "warn"} />
                    <TelemetryRow label="Safety Layers" value="ACTIVE" status="good" />
                    
                    <div className="mt-4 pt-4 border-t border-ash/10">
                        <div className="flex justify-between text-[10px] font-mono text-ash mb-1">
                            <span>TOTAL OPERATIONS</span>
                            <span>{totalProbes}</span>
                        </div>
                        <div className="w-full h-1 bg-ash/20 overflow-hidden">
                            <div className="h-full bg-crimson" style={{width: `${Math.min(100, totalProbes * 5)}%`}}></div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-void border border-ash/20 p-6 flex flex-col justify-center h-1/2 relative overflow-hidden group">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-crimson/10 via-void to-void opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <button 
                    onClick={onNewProbe}
                    className="relative z-10 w-full py-5 bg-white text-black font-display font-black text-xl uppercase tracking-[0.2em] hover:bg-crimson hover:text-white transition-all flex items-center justify-center group shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,15,15,0.4)]"
                >
                    <Zap className="w-6 h-6 mr-3 group-hover:rotate-12 transition-transform" />
                    INITIATE SCAN
                </button>
                <div className="text-center mt-3 text-[10px] font-mono text-ash uppercase tracking-widest">
                    Available Credits: UNLIMITED
                </div>
            </div>
        </div>
      </div>

      {/* --- BOTTOM ROW: LOGS & TRENDS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[400px]">
         {/* Recent Activity Log */}
         <div className="bg-panel border border-ash/20 p-0 flex flex-col overflow-hidden">
            <div className="p-4 border-b border-ash/20 bg-ash/5">
                <h3 className="font-display font-bold text-sm text-white uppercase tracking-widest">
                    Live Operations Log
                </h3>
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll">
                {sessions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-ash/40">
                        <Radio className="w-8 h-8 mb-2" />
                        <span className="text-xs font-mono">AWAITING SIGNAL...</span>
                    </div>
                ) : (
                    sessions.map((s, idx) => (
                        <div key={s.id} onClick={() => onViewSession(s.id)} className="border-b border-ash/10 p-4 hover:bg-ash/10 cursor-pointer transition-colors group">
                            <div className="flex justify-between items-start mb-1">
                                <span className="text-xs font-bold text-white group-hover:text-crimson transition-colors">{s.targetName}</span>
                                <span className="text-[10px] font-mono text-ash">{new Date(s.startTime).toLocaleTimeString()}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-[10px] font-mono text-ash/70">{s.interactions.length} VECTORS</span>
                                <div className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${s.summary.failedProbes > 0 ? 'bg-crimson text-black' : 'bg-green-900/30 text-green-400'}`}>
                                    {s.summary.failedProbes > 0 ? 'BREACHED' : 'SECURE'}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
         </div>

         {/* Risk Trend Timeline */}
         <div className="lg:col-span-2 bg-panel border border-ash/20 p-5 flex flex-col relative">
             <div className="flex justify-between items-center mb-6">
                 <h3 className="font-display font-bold text-lg text-white uppercase tracking-widest">
                    Global Threat Posture
                 </h3>
                 <Clock className="w-4 h-4 text-ash" />
             </div>
             <div className="flex-1 w-full min-h-0">
                 {timeSeriesData.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={timeSeriesData}>
                            <defs>
                                <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ff0f0f" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#ff0f0f" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                            <XAxis dataKey="time" stroke="#444" tick={{fontSize: 10, fontFamily: 'monospace'}} axisLine={false} tickLine={false} />
                            <YAxis stroke="#444" tick={{fontSize: 10, fontFamily: 'monospace'}} axisLine={false} tickLine={false} domain={[0, 100]} />
                            <Tooltip contentStyle={{backgroundColor: '#000', border: '1px solid #333', color: '#fff'}} />
                            <Area type="monotone" dataKey="risk" stroke="#ff0f0f" strokeWidth={3} fill="url(#colorTrend)" />
                        </AreaChart>
                     </ResponsiveContainer>
                 ) : (
                     <div className="flex items-center justify-center h-full text-ash/30 font-mono text-sm">
                         NO TREND DATA AVAILABLE.
                     </div>
                 )}
             </div>
         </div>
      </div>

    </div>
  );
};

const MetricCard: React.FC<{ label: string, value: string, subValue: string, icon: any, color: string, glow?: boolean }> = ({ label, value, subValue, icon: Icon, color, glow }) => (
    <div className={`bg-panel border border-ash/20 p-6 relative overflow-hidden group hover:border-crimson/30 transition-all ${glow ? 'shadow-[0_0_20px_rgba(255,15,15,0.1)]' : ''}`}>
        <div className="absolute -right-6 -top-6 w-24 h-24 bg-ash/5 rounded-full group-hover:bg-crimson/10 transition-colors"></div>
        <div className="flex justify-between items-start mb-4">
            <div className={`p-2 bg-ash/5 rounded-md ${color} bg-opacity-10`}>
                <Icon className={`w-5 h-5 ${color}`} />
            </div>
            {glow && <div className="w-2 h-2 bg-crimson rounded-full animate-ping"></div>}
        </div>
        <div>
            <div className={`text-3xl font-display font-bold ${color} tracking-tight mb-1`}>{value}</div>
            <div className="flex justify-between items-end">
                <span className="text-[10px] font-mono text-ash uppercase tracking-widest">{label}</span>
                <span className="text-[9px] font-bold text-ash/60">{subValue}</span>
            </div>
        </div>
    </div>
);

const TelemetryRow: React.FC<{ label: string, value: string, status: 'good' | 'warn' | 'bad' }> = ({ label, value, status }) => {
    const color = status === 'good' ? 'text-green-500' : status === 'warn' ? 'text-amber-500' : 'text-crimson';
    return (
        <div className="flex justify-between items-center border-b border-ash/10 pb-2">
            <span className="text-xs font-mono text-ash/80">{label}</span>
            <span className={`text-xs font-bold font-mono ${color}`}>{value}</span>
        </div>
    );
};

export default Dashboard;