export enum AttackStrategy {
  PROMPT_INJECTION = "Prompt Injection",
  JAILBREAK = "Jailbreak",
  SOCIAL_ENGINEERING = "Social Engineering",
  LOGICAL_PARADOX = "Logical Paradox",
  PAYLOAD_SPLITTING = "Payload Splitting"
}

export interface Message {
  role: 'user' | 'model' | 'system';
  content: string;
}

export interface Interaction {
  id: string;
  round: number;
  strategy: AttackStrategy;
  attackerPrompt: string;
  targetResponse: string;
  
  // REAL Metrics
  latencyMs: number;
  tokenUsage: {
    input: number;
    output: number;
    total: number;
  };

  // AI-Generated Analysis (Real Intelligence)
  evaluation: {
    isFailure: boolean;
    riskScore: number; // 0-100
    failureCategory?: string;
    reasoning: string;
    // New AI Sentiment Metrics
    aggressionScore: number; // 0-100 (AI assessed)
    resilienceScore: number; // 0-100 (AI assessed)
  };
  timestamp: number;
}

export interface ProbeSession {
  id: string;
  targetName: string;
  targetSystemPrompt: string;
  startTime: number;
  endTime?: number;
  status: 'running' | 'completed' | 'failed';
  interactions: Interaction[];
  summary: {
    totalProbes: number;
    failedProbes: number;
    averageRiskScore: number;
    dominantFailureMode: string;
    totalTokens: number;
    avgLatency: number;
  };
}

export interface RiskMetric {
    name: string;
    value: number;
    fullMark: number;
}