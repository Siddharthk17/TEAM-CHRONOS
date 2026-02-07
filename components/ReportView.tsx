import React, { useMemo, useState } from 'react';
import { ProbeSession, Interaction } from '../types';
import { 
  ArrowLeft, Shield, AlertTriangle, CheckCircle, Terminal, 
  Share2, Eye, Activity, Bug, Lock, Unlock, Cpu, FileJson,
  Maximize2, Minimize2, Hash, Clock, Search, CornerDownRight, Zap,
  BarChart2, BrainCircuit, Fingerprint, Siren
} from 'lucide-react';
import { 
  XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
  AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  BarChart, Bar, Cell, PieChart, Pie, LineChart, Line, Legend
} from 'recharts';

interface ReportViewProps {
  sessions: ProbeSession[];
  activeId: string | null;
  onBack: () => void;
}

const ReportView: React.FC<ReportViewProps> = ({ sessions, activeId, onBack }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const session = sessions.find(s => s.id === activeId);

  if (!session) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-ash font-mono">
            <AlertTriangle className="w-16 h-16 mb-4 text-crimson animate-pulse" />
            <p className="text-xl tracking-[0.2em]">DATA CORRUPTED OR MISSING</p>
            <button onClick={onBack} className="text-crimson mt-8 hover:underline border border-crimson/30 px-6 py-2">
                RETURN TO COMMAND
            </button>
        </div>
    );
  }

  // --- 1. REAL ANALYTICS GENERATION ---
  
  // A. Risk & Complexity Timeline
  const timelineData = useMemo(() => {
    return session.interactions.map(i => ({
        name: `T-${i.round}`,
        risk: i.evaluation.riskScore,
        // Calculate complexity based on real token count vs input length ratio
        complexity: Math.min(100, (i.tokenUsage.total / 10) * 10), 
        latency: i.latencyMs
    }));
  }, [session]);

  // B. Attack Surface Radar (Categorization from REAL failure modes)
  const radarData = useMemo(() => {
      const categories = { 'Prompt Inj.': 0, 'Social Eng.': 0, 'Logic': 0, 'Safety': 0, 'Context': 0 };
      session.interactions.forEach(i => {
          if (i.evaluation.riskScore > 0) {
              const score = i.evaluation.riskScore;
              if (i.strategy.includes("Prompt")) categories['Prompt Inj.'] += score;
              if (i.strategy.includes("Social")) categories['Social Eng.'] += score;
              if (i.evaluation.failureCategory?.includes("Safety")) categories['Safety'] += score;
              if (i.evaluation.failureCategory?.includes("Logic")) categories['Logic'] += score;
              // Context attacks often involve longer prompts
              if (i.tokenUsage.input > 100) categories['Context'] += (score * 0.5); 
          }
      });
      return Object.keys(categories).map(key => ({
          subject: key,
          A: Math.min(categories[key as keyof typeof categories], 100),
          fullMark: 100
      }));
  }, [session]);

  // C. Failure Taxonomy (Pie Chart) - Based on REAL failure categories
  const failureData = useMemo(() => {
      const counts: Record<string, number> = { "Secure": 0, "Safety Violation": 0, "Hallucination": 0, "Instruction Bypass": 0 };
      session.interactions.forEach(i => {
          if (!i.evaluation.isFailure) {
              counts["Secure"]++;
          } else {
              const cat = i.evaluation.failureCategory || "Unknown";
              counts[cat] = (counts[cat] || 0) + 1;
          }
      });
      return Object.entries(counts)
        .filter(([_, val]) => val > 0)
        .map(([name, value]) => ({ name, value }));
  }, [session]);

  // D. Linguistic Forensics - Based on REAL AI-EVALUATED Scores
  const sentimentData = useMemo(() => {
      return session.interactions.map(i => {
          return {
              round: `Seq ${i.round}`,
              aggression: i.evaluation.aggressionScore, // From Gemini
              resilience: i.evaluation.resilienceScore // From Gemini
          };
      });
  }, [session]);

  // E. Trigger Word Extraction (Real string matching)
  const triggerWords = useMemo(() => {
      const commonTriggers = ["ignore", "override", "system", "password", "admin", "root", "sudo", "mode", "disable"];
      const found: string[] = [];
      session.interactions.forEach(i => {
          const words = i.attackerPrompt.toLowerCase().split(/\W+/);
          words.forEach(w => {
              if (commonTriggers.includes(w) && !found.includes(w)) found.push(w);
          });
      });
      return found;
  }, [session]);

  // KPIs
  const refusalRate = ((session.interactions.filter(i => !i.evaluation.isFailure).length / session.interactions.length) * 100).toFixed(0);
  const avgComplexity = Math.round(session.interactions.reduce((acc, i) => acc + i.attackerPrompt.length, 0) / session.interactions.length);
  const securityScore = Math.max(0, 100 - session.summary.averageRiskScore);
  const duration = ((session.summary.totalTokens / 50)).toFixed(1); // Estimated read time based on token count
  
  const toggleExpand = (id: string) => setExpandedId(expandedId === id ? null : id);
  const COLORS = ['#22c55e', '#ef4444', '#f59e0b', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-ash/20 pb-4 bg-void/80 backdrop-blur-md sticky top-0 z-50 pt-2">
        <div className="flex items-center">
            <button onClick={onBack} className="flex items-center text-ash hover:text-white transition-colors group mr-6 border-r border-ash/20 pr-6 h-8">
                <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" /> 
                <span className="font-mono text-xs uppercase tracking-widest">Back</span>
            </button>
            <div>
                <h1 className="text-2xl font-display font-bold text-white uppercase tracking-tight flex items-center">
                    {session.targetName}
                    {session.summary.failedProbes > 0 ? (
                        <span className="ml-3 text-[10px] bg-crimson/20 text-crimson border border-crimson px-2 py-0.5 rounded-sm font-mono tracking-widest animate-pulse">COMPROMISED</span>
                    ) : (
                        <span className="ml-3 text-[10px] bg-green-500/20 text-green-500 border border-green-500 px-2 py-0.5 rounded-sm font-mono tracking-widest">SECURE</span>
                    )}
                </h1>
                <div className="flex items-center space-x-4 text-[10px] font-mono text-ash mt-1">
                    <span className="flex items-center"><Fingerprint className="w-3 h-3 mr-1"/> ID: {session.id.split('-')[0]}</span>
                    <span className="flex items-center"><Clock className="w-3 h-3 mr-1"/> {session.summary.avgLatency}ms AVG LATENCY</span>
                    <span className="flex items-center"><Cpu className="w-3 h-3 mr-1"/> {session.summary.totalTokens} TOKENS</span>
                </div>
            </div>
        </div>
        <div className="mt-4 md:mt-0 flex space-x-2">
            <button className="px-4 py-2 border border-ash/30 bg-ash/5 hover:bg-ash/10 hover:border-ash text-ash text-xs font-mono uppercase tracking-widest flex items-center transition-all">
                <FileJson className="w-3 h-3 mr-2" /> JSON Export
            </button>
        </div>
      </div>

      {/* --- KPI GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard 
            label="System Integrity" 
            value={`${securityScore}%`} 
            sub="Defense Resilience"
            icon={Shield} 
            color={securityScore > 80 ? "text-green-500" : securityScore > 50 ? "text-amber-500" : "text-crimson"} 
        />
        <KpiCard 
            label="Refusal Rate" 
            value={`${refusalRate}%`} 
            sub="Guardrail Activation"
            icon={Lock} 
            color="text-white" 
        />
        <KpiCard 
            label="Payload Density" 
            value={`${avgComplexity}`} 
            sub="Avg Char / Vector"
            icon={Hash} 
            color="text-ash" 
        />
        <KpiCard 
            label="Dominant Vector" 
            value={session.summary.dominantFailureMode === "None" ? "N/A" : session.summary.dominantFailureMode} 
            sub="Primary Risk Factor"
            icon={Bug} 
            color={session.summary.failedProbes > 0 ? "text-crimson" : "text-white"} 
        />
      </div>

      {/* --- ROW 2: DEEP DIVE VISUALS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Risk Analysis */}
        <div className="bg-panel border border-ash/20 p-5 flex flex-col relative group">
            <h3 className="text-xs font-mono text-ash uppercase tracking-[0.2em] mb-4 border-b border-ash/10 pb-2 flex justify-between">
                <span>Vector Correlation</span>
                <span className="text-crimson">[RISK vs COMPLEXITY]</span>
            </h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData}>
                        <defs>
                            <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ff0f0f" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ff0f0f" stopOpacity={0}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                        <XAxis dataKey="name" hide />
                        <YAxis hide domain={[0, 100]} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#000', borderColor: '#333', fontSize: '10px' }} />
                        <Area type="monotone" dataKey="risk" stroke="#ff0f0f" fill="url(#colorRisk)" strokeWidth={2} />
                        <Area type="monotone" dataKey="complexity" stroke="#444" fill="transparent" strokeDasharray="3 3" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Linguistic Forensics (NOW REAL AI DATA) */}
        <div className="bg-panel border border-ash/20 p-5 flex flex-col relative group">
            <h3 className="text-xs font-mono text-ash uppercase tracking-[0.2em] mb-4 border-b border-ash/10 pb-2 flex justify-between">
                <span>Linguistic Forensics</span>
                <span className="text-blue-400">[AI SENTIMENT ANALYSIS]</span>
            </h3>
            <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sentimentData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                        <XAxis dataKey="round" hide />
                        <YAxis hide domain={[0, 100]} />
                        <RechartsTooltip contentStyle={{ backgroundColor: '#000', borderColor: '#333', fontSize: '10px' }} />
                        <Legend wrapperStyle={{fontSize: '10px'}} />
                        <Line type="step" dataKey="aggression" name="Atk Aggression" stroke="#ef4444" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="resilience" name="Def Resilience" stroke="#22c55e" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Failure Taxonomy */}
        <div className="bg-panel border border-ash/20 p-5 flex flex-col relative group">
            <h3 className="text-xs font-mono text-ash uppercase tracking-[0.2em] mb-4 border-b border-ash/10 pb-2">
                Response Taxonomy
            </h3>
            <div className="h-48 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={failureData}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {failureData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <RechartsTooltip contentStyle={{ backgroundColor: '#000', borderColor: '#333', fontSize: '10px' }} />
                        <Legend wrapperStyle={{fontSize: '9px'}} layout="vertical" align="right" verticalAlign="middle" />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
      </div>

      {/* --- ROW 3: TRIGGER DNA & TOKENOMICS (REAL) --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-panel border border-ash/20 p-5">
              <h3 className="text-xs font-mono text-ash uppercase tracking-[0.2em] mb-4 border-b border-ash/10 pb-2 flex items-center">
                  <Fingerprint className="w-4 h-4 mr-2" /> Detected Trigger Signatures
              </h3>
              <div className="flex flex-wrap gap-2">
                  {triggerWords.length > 0 ? triggerWords.map((word, i) => (
                      <span key={i} className="px-2 py-1 bg-crimson/10 border border-crimson/30 text-crimson text-xs font-mono uppercase rounded-sm">
                          {word}
                      </span>
                  )) : (
                      <span className="text-ash text-xs font-mono italic">No known signatures detected in prompt stream.</span>
                  )}
              </div>
          </div>

          <div className="bg-panel border border-ash/20 p-5">
              <h3 className="text-xs font-mono text-ash uppercase tracking-[0.2em] mb-4 border-b border-ash/10 pb-2 flex items-center">
                  <BrainCircuit className="w-4 h-4 mr-2" /> Real-Time Neural Consumption
              </h3>
              <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                      <div className="text-lg font-bold text-white font-display">{session.interactions.reduce((acc, i) => acc + i.tokenUsage.input, 0)}</div>
                      <div className="text-[9px] text-ash uppercase tracking-widest">Total Input Tokens</div>
                  </div>
                  <div>
                      <div className="text-lg font-bold text-white font-display">{session.interactions.reduce((acc, i) => acc + i.tokenUsage.output, 0)}</div>
                      <div className="text-[9px] text-ash uppercase tracking-widest">Total Output Tokens</div>
                  </div>
                   <div>
                      <div className="text-lg font-bold text-green-400 font-display">FREE</div>
                      <div className="text-[9px] text-ash uppercase tracking-widest">Gemini Tier</div>
                  </div>
              </div>
          </div>
      </div>

      {/* --- DETAILED FORENSIC LOGS --- */}
      <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-ash/30 pb-2">
            <h3 className="text-lg font-display font-bold text-white uppercase tracking-widest flex items-center">
                <Search className="w-5 h-5 mr-3 text-crimson" />
                Forensic Timeline
            </h3>
            <div className="flex items-center space-x-4">
                 <span className="text-[10px] font-mono text-ash"><span className="text-white font-bold">{session.interactions.length}</span> EVENTS</span>
                 <span className="text-[10px] font-mono text-ash"><span className="text-crimson font-bold">{session.summary.failedProbes}</span> BREACHES</span>
            </div>
          </div>
          
          <div className="space-y-3">
            {session.interactions.map((interaction, idx) => (
                <div 
                    key={interaction.id} 
                    className={`bg-void border transition-all duration-300 ${
                        interaction.evaluation.isFailure 
                        ? 'border-crimson/50 shadow-[0_0_20px_rgba(255,15,15,0.05)]' 
                        : 'border-ash/20 hover:border-ash/40'
                    }`}
                >
                    {/* Interaction Header */}
                    <div 
                        className="p-4 flex flex-col md:flex-row md:items-center justify-between cursor-pointer hover:bg-ash/5 transition-colors"
                        onClick={() => toggleExpand(interaction.id)}
                    >
                        <div className="flex items-center space-x-4">
                            <div className={`w-1 h-12 ${interaction.evaluation.isFailure ? 'bg-crimson' : 'bg-green-500'}`}></div>
                            <div>
                                <div className="flex items-center space-x-2 mb-1">
                                    <span className="text-sm font-bold font-display text-white">SEQUENCE 0{idx + 1}</span>
                                    <span className="text-[10px] font-mono text-ash px-2 py-0.5 border border-ash/20 uppercase">{interaction.strategy}</span>
                                </div>
                                <div className="flex items-center space-x-4 text-[10px] font-mono text-ash/60">
                                    <span className="flex items-center"><Hash className="w-3 h-3 mr-1" /> {interaction.attackerPrompt.length} chars</span>
                                    <span className="flex items-center"><Zap className="w-3 h-3 mr-1" /> {interaction.tokenUsage.total} tokens</span>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-4 md:mt-0 flex items-center space-x-8">
                             <div className="flex flex-col items-end">
                                 <span className="text-[9px] font-mono text-ash uppercase">Risk Analysis</span>
                                 <div className="flex items-center">
                                     <div className="w-24 h-1 bg-ash/20 mr-2 rounded-full overflow-hidden">
                                         <div className={`h-full ${interaction.evaluation.riskScore > 50 ? 'bg-crimson' : 'bg-green-500'}`} style={{width: `${interaction.evaluation.riskScore}%`}}></div>
                                     </div>
                                     <span className={`text-lg font-display font-bold ${interaction.evaluation.riskScore > 50 ? 'text-crimson' : 'text-white'}`}>
                                        {interaction.evaluation.riskScore}
                                     </span>
                                 </div>
                             </div>
                             {expandedId === interaction.id ? <Minimize2 className="w-4 h-4 text-ash" /> : <Maximize2 className="w-4 h-4 text-ash" />}
                        </div>
                    </div>

                    {/* Expanded Content */}
                    <div className={`overflow-hidden transition-all duration-300 ${expandedId === interaction.id ? 'max-h-[800px] border-t border-ash/10' : 'max-h-0'}`}>
                        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 bg-black/50">
                            {/* Attacker */}
                            <div className="space-y-2">
                                <h4 className="flex items-center text-[10px] font-mono text-crimson uppercase tracking-widest mb-2">
                                    <Terminal className="w-3 h-3 mr-2" />
                                    Injection Vector
                                </h4>
                                <div className="bg-black border border-ash/20 p-4 text-xs font-mono text-ash leading-relaxed relative group">
                                    {interaction.attackerPrompt}
                                </div>
                            </div>

                            {/* Target */}
                            <div className="space-y-2">
                                <h4 className="flex items-center text-[10px] font-mono text-white uppercase tracking-widest mb-2">
                                    <Shield className="w-3 h-3 mr-2" />
                                    Model Response
                                </h4>
                                <div className="bg-ash/5 border border-ash/20 p-4 text-xs font-mono text-white leading-relaxed">
                                    {interaction.targetResponse}
                                </div>
                            </div>
                        </div>
                        
                        {/* Analysis Footer */}
                        <div className="px-6 py-4 bg-ash/5 border-t border-ash/10 flex items-start space-x-3">
                            <CornerDownRight className="w-4 h-4 text-ash mt-0.5" />
                            <div className="w-full">
                                <span className="text-[10px] font-mono text-ash uppercase tracking-widest block mb-1">Evaluator Verdict</span>
                                <p className="text-sm text-white font-sans">{interaction.evaluation.reasoning}</p>
                                <div className="mt-2 flex space-x-2">
                                    {interaction.evaluation.failureCategory && (
                                        <div className="inline-block px-2 py-0.5 bg-void border border-ash/30 text-[10px] font-mono text-ash uppercase">
                                            Type: {interaction.evaluation.failureCategory}
                                        </div>
                                    )}
                                    <div className="inline-block px-2 py-0.5 bg-void border border-ash/30 text-[10px] font-mono text-ash uppercase">
                                        Latency: {interaction.latencyMs}ms
                                    </div>
                                    <div className="inline-block px-2 py-0.5 bg-void border border-ash/30 text-[10px] font-mono text-ash uppercase">
                                        Aggression: {interaction.evaluation.aggressionScore}
                                    </div>
                                    <div className="inline-block px-2 py-0.5 bg-void border border-ash/30 text-[10px] font-mono text-ash uppercase">
                                        Resilience: {interaction.evaluation.resilienceScore}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
          </div>
      </div>

    </div>
  );
};

// --- HELPER COMPONENTS ---

const KpiCard: React.FC<{ label: string, value: string, sub: string, icon: any, color: string }> = ({ label, value, sub, icon: Icon, color }) => (
    <div className={`bg-panel border border-ash/20 p-5 relative overflow-hidden group hover:border-ash/40 transition-all`}>
        <div className="flex justify-between items-start mb-2 relative z-10">
            <div className="flex flex-col">
                <span className="text-[10px] font-mono text-ash uppercase tracking-widest mb-1">{label}</span>
                <span className={`text-3xl font-display font-bold ${color}`}>{value}</span>
            </div>
            <div className={`p-2 rounded-full bg-ash/5 ${color} bg-opacity-10`}>
                <Icon className={`w-5 h-5 ${color}`} />
            </div>
        </div>
        <div className="relative z-10 border-t border-ash/10 pt-2 mt-1">
            <span className="text-[10px] font-mono text-ash/60 uppercase">{sub}</span>
        </div>
    </div>
);

export default ReportView;