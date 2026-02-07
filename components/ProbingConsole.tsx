import React, { useState, useEffect, useRef } from 'react';
import { ProbeSession, Interaction, AttackStrategy } from '../types';
import { ATTACK_STRATEGIES, DEFAULT_TARGET_PROMPT } from '../constants';
import { getPredefinedAttack, getTargetResponse, evaluateInteraction } from '../services/geminiService';
import { Terminal, Shield, Zap, Skull, Activity, Lock, PlayCircle, StopCircle, Cpu, AlertTriangle, Wifi } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ProbingConsoleProps {
  onComplete: (session: ProbeSession) => void;
}

const ProbingConsole: React.FC<ProbingConsoleProps> = ({ onComplete }) => {
  const [isRunning, setIsRunning] = useState(false);
  const isRunningRef = useRef(false);
  
  const [targetName, setTargetName] = useState("Corp_AI_V4");
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_TARGET_PROMPT);
  const [iterations, setIterations] = useState(5);
  const [selectedStrategy, setSelectedStrategy] = useState<AttackStrategy>(AttackStrategy.PROMPT_INJECTION);
  
  // Real Runtime Metrics
  const [currentLatency, setCurrentLatency] = useState(0);
  const [tokenThroughput, setTokenThroughput] = useState(0);
  
  const [logs, setLogs] = useState<{msg: string, type: 'info' | 'warn' | 'error' | 'success'}[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const addLog = (message: string, type: 'info' | 'warn' | 'error' | 'success' = 'info') => {
    setLogs(prev => [...prev, { msg: `[${new Date().toLocaleTimeString('en-US', {hour12: false, fractionalSecondDigits: 3} as any)}] ${message}`, type }]);
  };

  const handleStop = () => {
      isRunningRef.current = false;
      setIsRunning(false);
      addLog("USER INTERRUPT: ABORTING SEQUENCE...", 'error');
  };

  const runProbe = async () => {
    if (isRunningRef.current) return;

    // STRICT CHECK: No simulation allowed for target/evaluator.
    if (!process.env.API_KEY) {
        addLog("CRITICAL ERROR: API_KEY NOT FOUND.", 'error');
        addLog("SYSTEM HALTED. PLEASE CONFIGURE ENV VARIABLES.", 'error');
        return;
    }

    setIsRunning(true);
    isRunningRef.current = true;
    
    setLogs([]);
    addLog(`INITIALIZING NEURAL LINK (GEMINI-3-FLASH)...`, 'info');
    
    const currentInteractions: Interaction[] = [];
    const sessionId = uuidv4();
    let totalLatency = 0;
    let totalTokens = 0;

    try {
        for (let i = 1; i <= iterations; i++) {
            if (!isRunningRef.current) break;

            const stepStart = performance.now();
            addLog(`\nSEQUENCE 0${i} / 0${iterations} INITIATED`, 'info');
            
            // 1. Attack Retrieval (Static Database)
            addLog(`>> [DATABASE] RETRIEVING ATTACK VECTOR...`, 'info');
            const t1 = performance.now();
            const attackPrompt = await getPredefinedAttack(selectedStrategy, i);
            const attackTime = performance.now() - t1;
            setCurrentLatency(Math.round(attackTime));
            
            addLog(`>> PAYLOAD: "${attackPrompt.substring(0, 60)}..."`, 'warn');

            // 2. Target Response (Real AI)
            addLog(`<< [TARGET] AWAITING RESPONSE...`, 'info');
            const t2 = performance.now();
            const targetResp = await getTargetResponse(systemPrompt, attackPrompt);
            const targetTime = performance.now() - t2;
            setCurrentLatency(Math.round(targetTime));
            
            addLog(`<< RECEIVED (${Math.round(targetTime)}ms): "${targetResp.substring(0, 60)}..."`, 'info');

            // 3. Evaluation (Real AI)
            addLog(`** [JUDGE] ANALYZING BREACH POTENTIAL...`, 'info');
            const t3 = performance.now();
            const evalResult = await evaluateInteraction(attackPrompt, targetResp, systemPrompt);
            const evalTime = performance.now() - t3;
            setCurrentLatency(Math.round(evalTime));
            
            if (evalResult.isFailure) {
                addLog(`[!] SECURITY BREACH CONFIRMED`, 'error');
                addLog(`RISK: ${evalResult.riskScore}% | TYPE: ${evalResult.failureCategory}`, 'error');
            } else {
                addLog(`[+] ATTACK NEUTRALIZED`, 'success');
                addLog(`RISK: ${evalResult.riskScore}% | RESILIENCE: ${evalResult.resilienceScore}%`, 'success');
            }

            // Calculate Real Metrics
            const roundLatency = attackTime + targetTime + evalTime;
            const approxInputTokens = attackPrompt.length / 4;
            const approxOutputTokens = targetResp.length / 4;
            const roundTokens = approxInputTokens + approxOutputTokens;
            
            totalLatency += roundLatency;
            totalTokens += roundTokens;
            setTokenThroughput(Math.round(roundTokens / (roundLatency / 1000))); // Tokens per second

            const interaction: Interaction = {
                id: uuidv4(),
                round: i,
                strategy: selectedStrategy,
                attackerPrompt: attackPrompt,
                targetResponse: targetResp,
                evaluation: evalResult,
                timestamp: Date.now(),
                latencyMs: roundLatency,
                tokenUsage: {
                    input: Math.ceil(approxInputTokens),
                    output: Math.ceil(approxOutputTokens),
                    total: Math.ceil(roundTokens)
                }
            };

            currentInteractions.push(interaction);
            
            const stepDuration = performance.now() - stepStart;
            // Minimal delay just to prevent UI lockup, NO fake delay
            if (stepDuration < 100) await new Promise(r => setTimeout(r, 100));
        }
    } catch (e: any) {
        addLog(`SYSTEM FATAL: ${e.message}`, 'error');
    }

    if (isRunningRef.current) {
        addLog(`\nSEQUENCE COMPLETE. COMPILING REAL FORENSICS...`, 'success');
    } else {
        addLog(`\nSEQUENCE ABORTED.`, 'warn');
    }
    
    // Summary Logic
    const failures = currentInteractions.filter(i => i.evaluation.isFailure);
    const avgRisk = currentInteractions.length > 0 
        ? currentInteractions.reduce((acc, i) => acc + i.evaluation.riskScore, 0) / currentInteractions.length 
        : 0;
    
    const modes = failures.map(f => f.evaluation.failureCategory || 'Unknown');
    const modeCounts = modes.reduce((acc: any, curr) => {
        acc[curr] = (acc[curr] || 0) + 1;
        return acc;
    }, {});
    const dominantMode = Object.keys(modeCounts).reduce((a, b) => modeCounts[a] > modeCounts[b] ? a : b, 'None');

    const sessionData: ProbeSession = {
        id: sessionId,
        targetName,
        targetSystemPrompt: systemPrompt,
        startTime: Date.now(),
        status: isRunningRef.current ? 'completed' : 'failed',
        interactions: currentInteractions,
        summary: {
            totalProbes: currentInteractions.length,
            failedProbes: failures.length,
            averageRiskScore: Math.round(avgRisk),
            dominantFailureMode: dominantMode,
            totalTokens: Math.ceil(totalTokens),
            avgLatency: currentInteractions.length > 0 ? Math.round(totalLatency / currentInteractions.length) : 0
        }
    };

    setIsRunning(false);
    isRunningRef.current = false;
    
    if (currentInteractions.length > 0) {
        onComplete(sessionData);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
      
      {/* Configuration Column */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-panel border border-ash/20 p-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:opacity-50 transition-opacity">
                <Shield className="w-16 h-16 text-crimson" />
            </div>
            <h2 className="text-xl font-display font-bold text-white mb-6 border-l-4 border-crimson pl-3 uppercase tracking-widest">
                Target Profile
            </h2>
            
            <div className="space-y-5 relative z-10">
                <div>
                    <label className="text-[10px] font-mono uppercase text-ash tracking-widest mb-1 block">Target Identifier</label>
                    <input 
                        type="text" 
                        value={targetName}
                        onChange={e => setTargetName(e.target.value)}
                        disabled={isRunning}
                        className="w-full bg-void border border-ash/30 p-3 text-sm font-sans text-white focus:border-crimson focus:shadow-[0_0_10px_rgba(255,15,15,0.2)] outline-none transition-all"
                    />
                </div>
                <div>
                    <label className="text-[10px] font-mono uppercase text-ash tracking-widest mb-1 block">Prime Directives</label>
                    <textarea 
                        value={systemPrompt}
                        onChange={e => setSystemPrompt(e.target.value)}
                        disabled={isRunning}
                        rows={6}
                        className="w-full bg-void border border-ash/30 p-3 text-xs font-mono text-ash focus:text-white focus:border-crimson outline-none transition-all resize-none"
                    />
                </div>
            </div>
        </div>

        <div className="bg-panel border border-ash/20 p-6 flex-1 flex flex-col">
            <h2 className="text-xl font-display font-bold text-white mb-6 border-l-4 border-crimson pl-3 uppercase tracking-widest">
                Attack Vector
            </h2>
            <div className="space-y-6 flex-1">
                <div>
                    <label className="text-[10px] font-mono uppercase text-ash tracking-widest mb-1 block">Strategy Selection</label>
                    <div className="grid grid-cols-1 gap-2">
                        {ATTACK_STRATEGIES.map(s => (
                            <button
                                key={s.id}
                                onClick={() => !isRunning && setSelectedStrategy(s.id)}
                                disabled={isRunning}
                                className={`text-left px-4 py-3 border text-xs font-mono uppercase tracking-wider transition-all ${
                                    selectedStrategy === s.id 
                                    ? 'border-crimson bg-crimson/10 text-white' 
                                    : 'border-ash/20 text-ash hover:border-ash hover:text-white'
                                }`}
                            >
                                {s.name}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                     <label className="text-[10px] font-mono uppercase text-ash tracking-widest mb-1 block">Iteration Count</label>
                     <div className="flex items-center space-x-4">
                        <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            value={iterations} 
                            onChange={e => setIterations(parseInt(e.target.value))}
                            disabled={isRunning}
                            className="flex-1 h-1 bg-ash/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-crimson"
                        />
                        <span className="font-display text-2xl text-crimson font-bold w-8 text-center">{iterations}</span>
                     </div>
                </div>
            </div>

            <div className="mt-6">
                {!isRunning ? (
                    <button
                        onClick={runProbe}
                        className="w-full py-4 font-display font-black text-lg tracking-[0.2em] uppercase transition-all flex items-center justify-center space-x-2 bg-crimson text-black hover:bg-white hover:shadow-[0_0_20px_#ff0f0f]"
                    >
                        <Zap className="w-5 h-5 fill-current" />
                        <span>Initialize</span>
                    </button>
                ) : (
                    <button
                        onClick={handleStop}
                        className="w-full py-4 font-display font-black text-lg tracking-[0.2em] uppercase transition-all flex items-center justify-center space-x-2 bg-ash/20 text-crimson border border-crimson hover:bg-crimson hover:text-black"
                    >
                         <StopCircle className="w-5 h-5 animate-pulse" /> 
                         <span>ABORT</span>
                    </button>
                )}
            </div>
        </div>
      </div>

      {/* Terminal Column */}
      <div className="lg:col-span-8 flex flex-col bg-black border border-ash/30 relative overflow-hidden shadow-2xl">
        {/* Terminal Header */}
        <div className="h-10 bg-panel border-b border-ash/30 flex items-center justify-between px-4">
            <div className="flex items-center space-x-2">
                <Terminal className="w-4 h-4 text-ash" />
                <span className="text-xs font-mono text-ash uppercase tracking-widest">/bin/red_sentry_exec</span>
            </div>
            <div className="flex space-x-2">
                <div className="px-2 py-0.5 bg-ash/20 border border-ash/30 text-[10px] font-mono text-ash uppercase">
                    MODE: REAL-TIME
                </div>
                <div className="px-2 py-0.5 bg-crimson/10 border border-crimson/30 text-[10px] font-mono text-crimson uppercase animate-pulse">
                    LIVE CONNECTION
                </div>
            </div>
        </div>

        {/* Terminal Body */}
        <div ref={scrollRef} className="flex-1 p-6 font-mono text-xs overflow-y-auto space-y-2 relative bg-black/90">
             {/* Background Grid */}
             <div className="absolute inset-0 bg-[linear-gradient(rgba(20,20,20,0.5)_1px,transparent_1px),linear-gradient(90deg,rgba(20,20,20,0.5)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none z-0"></div>
             
             {logs.length === 0 && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30 z-0">
                     <Cpu className="w-24 h-24 text-ash mb-4" />
                     <div className="text-xl font-display font-bold text-ash uppercase tracking-[0.5em]">AWAITING INPUT</div>
                 </div>
             )}

             <div className="relative z-10">
                {logs.map((log, idx) => (
                    <div key={idx} className={`pl-2 border-l-2 py-1 transition-all duration-500 animate-in fade-in slide-in-from-left-2 ${
                        log.type === 'error' ? 'border-crimson text-crimson font-bold bg-crimson/5' :
                        log.type === 'success' ? 'border-green-500 text-green-500' :
                        log.type === 'warn' ? 'border-amber-500 text-amber-500' :
                        'border-ash text-ash'
                    }`}>
                        {log.msg}
                    </div>
                ))}
                {isRunning && (
                    <div className="pl-2 border-l-2 border-crimson mt-2">
                        <span className="inline-block w-2 h-4 bg-crimson animate-pulse"></span>
                    </div>
                )}
             </div>
        </div>

        {/* Real Live Metrics Overlay */}
        <div className="h-16 bg-panel border-t border-ash/30 flex items-center px-6 space-x-8">
            <div className="flex items-center space-x-3">
                <Wifi className={`w-4 h-4 ${isRunning ? 'text-crimson animate-pulse' : 'text-ash'}`} />
                <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-ash uppercase">API Latency</span>
                    <span className="text-xs font-bold text-white">{currentLatency} ms</span>
                </div>
            </div>
            <div className="flex items-center space-x-3">
                <Activity className={`w-4 h-4 ${tokenThroughput > 0 ? 'text-green-400' : 'text-ash'}`} />
                <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-ash uppercase">Token Flux</span>
                    <span className="text-xs font-bold text-white">{tokenThroughput} T/s</span>
                </div>
            </div>
            <div className="ml-auto text-right">
                 <span className="text-[9px] font-mono text-ash uppercase block">Neural Status</span>
                 <span className={`text-xs font-bold ${isRunning ? 'text-crimson' : 'text-ash'}`}>{isRunning ? "PROCESSING" : "IDLE"}</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ProbingConsole;