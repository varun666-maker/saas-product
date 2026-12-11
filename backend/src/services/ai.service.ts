import { config } from '../config';

export interface JobEstimateInput {
  categoryName: string;
  description: string;
  urgency?: boolean;
  address?: string;
}

export interface JobEstimateResult {
  lowRange: string;
  mediumRange: string;
  highRange: string;
  estimatedTotal: number;
  platformFee: number;
  workerEstimatedEarning: number;
  duration: string;
  complexityNote: string;
  certainty: number;
  recommendedTools: string[];
  requiredMaterials: string[];
  source: 'gemini' | 'heuristic';
}

const CATEGORY_BASELINES: Record<string, { base: number; duration: string; tools: string[]; materials: string[] }> = {
  Plumbing: {
    base: 550,
    duration: '45 - 75 Minutes',
    tools: ['Pipe Wrench', 'Adjustable Spanner', 'Teflon Tape Gun'],
    materials: ['PTFE Thread Seal Tape', 'Rubber Washers', 'PVC Coupler (if cracked)'],
  },
  Electrical: {
    base: 600,
    duration: '45 - 90 Minutes',
    tools: ['Digital Multimeter', 'Insulated Screwdriver Set', 'Wire Stripper'],
    materials: ['Copper Wire Roll', 'Insulation Tape', 'MCB / Modular Switch'],
  },
  'Appliance Repair': {
    base: 750,
    duration: '60 - 90 Minutes',
    tools: ['Clamp Meter', 'Nut Driver Kit', 'Diagnostic Tester'],
    materials: ['Replacement Capacitor/Sensor', 'Sealant Gasket', 'Thermal Fuse'],
  },
  Carpentry: {
    base: 650,
    duration: '60 - 120 Minutes',
    tools: ['Cordless Drill', 'Wood Chisel Set', 'Spirit Level'],
    materials: ['Wood Screws & Dowels', 'Wood Adhesive', 'Cabinet Hinges'],
  },
  Painting: {
    base: 1100,
    duration: '2 - 4 Hours',
    tools: ['Paint Roller & Tray', 'Putty Knife', 'Masking Tape'],
    materials: ['Wall Putty', 'Primer Coat', 'Emulsion Paint'],
  },
  Cleaning: {
    base: 650,
    duration: '60 - 120 Minutes',
    tools: ['Microfiber Scrubbers', 'Steam / Vacuum Nozzle', 'Protective Gloves'],
    materials: ['Eco-Safe Disinfectant', 'Descaling Solution', 'Glass Cleaner'],
  },
  'AC Repair': {
    base: 850,
    duration: '60 - 90 Minutes',
    tools: ['Manifold Pressure Gauge', 'Fin Comb', 'Jet Wash Pump'],
    materials: ['Cooling Coil Cleaner', 'Refrigerant Top-up', 'Drain Pipe'],
  },
  'Pest Control': {
    base: 900,
    duration: '60 - 90 Minutes',
    tools: ['Compression Sprayer', 'Gel Applicator', 'Safety Respirator'],
    materials: ['Odorless Herbal Gel', 'Residual Barrier Spray', 'Bait Stations'],
  },
};

function buildHeuristicEstimate(input: JobEstimateInput): JobEstimateResult {
  const baseline = CATEGORY_BASELINES[input.categoryName] || {
    base: 600,
    duration: '60 - 90 Minutes',
    tools: ['Standard Service Kit', 'Inspection Multitool'],
    materials: ['Standard Consumables & Fasteners'],
  };

  const desc = (input.description || '').toLowerCase();
  let multiplier = 1;
  let complexityNote = 'Standard diagnostic & service work detected';

  if (desc.includes('burst') || desc.includes('major') || desc.includes('replace') || desc.includes('install') || desc.includes('short circuit') || desc.includes('compressor')) {
    multiplier = 1.45;
    complexityNote = 'Part replacement or heavy repair likely required';
  } else if (desc.includes('leak') || desc.includes('trip') || desc.includes('noise') || desc.includes('not cooling')) {
    multiplier = 1.15;
    complexityNote = 'Targeted troubleshooting and seal/component fix';
  } else if (desc.includes('minor') || desc.includes('check') || desc.includes('tighten')) {
    multiplier = 0.85;
    complexityNote = 'Quick inspection & minor adjustment';
  }

  if (input.urgency) {
    multiplier += 0.15;
    complexityNote += ' (includes priority dispatch)';
  }

  const est = Math.round((baseline.base * multiplier) / 50) * 50;
  const lowMin = Math.max(250, Math.round((est * 0.65) / 50) * 50);
  const lowMax = Math.max(lowMin + 100, Math.round((est * 0.85) / 50) * 50);
  const medMin = lowMax;
  const medMax = Math.round((est * 1.2) / 50) * 50;
  const highMin = medMax;
  const highMax = Math.round((est * 1.6) / 50) * 50;

  const platformFee = config.platformFeeFlat;
  const commission = Math.round((est * config.platformCommissionPercent) / 100);
  const workerEstimatedEarning = Math.max(est - commission, 150);

  return {
    lowRange: `₹${lowMin}-${lowMax}`,
    mediumRange: `₹${medMin}-${medMax}`,
    highRange: `₹${highMin}-${highMax}`,
    estimatedTotal: est,
    platformFee,
    workerEstimatedEarning,
    duration: baseline.duration,
    complexityNote,
    certainty: 89,
    recommendedTools: baseline.tools,
    requiredMaterials: baseline.materials,
    source: 'heuristic',
  };
}

/**
 * Generates an AI-backed cost, duration, materials, and worker net-earning estimate
 * using Google Gemini (with a deterministic fallback if unavailable).
 */
export async function estimateJobWithAI(input: JobEstimateInput): Promise<JobEstimateResult> {
  const fallback = buildHeuristicEstimate(input);
  if (!config.geminiApiKey) {
    return fallback;
  }

  try {
    const prompt = `You are a pricing & field-service estimator for "Service Connect", an Indian home services marketplace (currency: INR ₹).
Analyze this service request and return ONLY valid JSON with these exact keys:
- lowMin (number, INR integer)
- lowMax (number, INR integer)
- medMin (number, INR integer)
- medMax (number, INR integer)
- highMin (number, INR integer)
- highMax (number, INR integer)
- estimatedTotal (number, realistic fair average INR integer between medMin and medMax)
- duration (string, e.g. "45 - 75 Minutes")
- complexityNote (string, max 12 words explaining scope)
- certainty (number, integer 80-97)
- recommendedTools (array of 3 short strings)
- requiredMaterials (array of 3 short strings)

Category: ${input.categoryName}
Description: ${input.description}
Urgent (<30 min dispatch): ${input.urgency ? 'Yes' : 'No'}
Location: ${input.address || 'Urban India'}`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        }),
      }
    );

    if (!response.ok) {
      console.warn('[AIService] Gemini estimate HTTP error:', response.status);
      return fallback;
    }

    const data: any = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return fallback;

    const parsed = JSON.parse(rawText);
    const estimatedTotal = Math.max(250, Math.round(Number(parsed.estimatedTotal) || fallback.estimatedTotal));
    const commission = Math.round((estimatedTotal * config.platformCommissionPercent) / 100);
    const workerEstimatedEarning = Math.max(estimatedTotal - commission, 150);

    return {
      lowRange: `₹${Math.round(parsed.lowMin || 300)}-${Math.round(parsed.lowMax || 500)}`,
      mediumRange: `₹${Math.round(parsed.medMin || 550)}-${Math.round(parsed.medMax || 850)}`,
      highRange: `₹${Math.round(parsed.highMin || 900)}-${Math.round(parsed.highMax || 1400)}`,
      estimatedTotal,
      platformFee: config.platformFeeFlat,
      workerEstimatedEarning,
      duration: String(parsed.duration || fallback.duration),
      complexityNote: String(parsed.complexityNote || fallback.complexityNote),
      certainty: Math.min(98, Math.max(75, Math.round(Number(parsed.certainty) || 91))),
      recommendedTools: Array.isArray(parsed.recommendedTools) && parsed.recommendedTools.length > 0
        ? parsed.recommendedTools.slice(0, 4).map(String)
        : fallback.recommendedTools,
      requiredMaterials: Array.isArray(parsed.requiredMaterials) && parsed.requiredMaterials.length > 0
        ? parsed.requiredMaterials.slice(0, 4).map(String)
        : fallback.requiredMaterials,
      source: 'gemini',
    };
  } catch (err) {
    console.warn('[AIService] Gemini estimate failed, using heuristic fallback:', err);
    return fallback;
  }
}

export interface WorkerInsightItem {
  id: string;
  type: 'opportunity' | 'tip' | 'bonus' | 'warning';
  title: string;
  description: string;
}

export async function generateWorkerAIInsights(params: {
  category: string;
  completedJobs: number;
  rating: number;
  monthlyEarnings: number;
  openJobsCount: number;
}): Promise<WorkerInsightItem[]> {
  const fallback: WorkerInsightItem[] = [
    {
      id: 'ai-1',
      type: 'opportunity',
      title: `${params.openJobsCount} Active ${params.category} Requests`,
      description: `Live customer demand is active in your category. Keeping your feed open helps capture urgent jobs faster.`,
    },
    {
      id: 'ai-2',
      type: 'tip',
      title: 'Transparent Billing Boosts Repeat Trust',
      description: `Your ${params.rating ? params.rating.toFixed(1) : '4.8'} rating puts you in a strong position—itemizing parts clearly raises 5-star reviews.`,
    },
    {
      id: 'ai-3',
      type: 'bonus',
      title: 'Zero-Wait Material Runs',
      description: `Check Nearby Material Stores before leaving for ${params.category} jobs to cut job turnaround time by up to 25%.`,
    },
  ];

  if (!config.geminiApiKey) return fallback;

  try {
    const prompt = `Generate 3 short, practical business insights for a "${params.category}" technician on Service Connect.
Stats: ${params.completedJobs} completed jobs, rating ${params.rating || 4.8}/5, ₹${params.monthlyEarnings} earned last 30 days, ${params.openJobsCount} open jobs nearby.
NEVER mention "training courses" or "take a course". Focus on earnings optimization, response speed, material sourcing, and customer trust.
Return ONLY JSON array of 3 objects with keys: id, type ("opportunity" | "tip" | "bonus"), title (max 6 words), description (max 22 words).`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
      }
    );

    if (!response.ok) return fallback;
    const data: any = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return fallback;
    const parsed = JSON.parse(rawText);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.slice(0, 3).map((item, idx) => ({
        id: String(item.id || `ai-${idx + 1}`),
        type: ['opportunity', 'tip', 'bonus', 'warning'].includes(item.type) ? item.type : 'tip',
        title: String(item.title || fallback[idx % fallback.length].title),
        description: String(item.description || fallback[idx % fallback.length].description),
      }));
    }
    return fallback;
  } catch {
    return fallback;
  }
}
