export interface PartEvolution {
  partId: string;
  partName: string;
  earlyPattern: string;
  currentPattern: string;
  evolutionStory: string;
  growthNarrative: string;
  breakthroughMoments: string[];
  currentTrend: 'improving' | 'stable' | 'fluctuating' | 'declining';
  harmonyScore: number; // 1-10
}

export interface PartRelationship {
  part1: string;
  part2: string;
  relationshipType: 'conflict' | 'support' | 'neutral' | 'collaboration';
  frequency: number;
  description: string;
  impact: string;
  growthOpportunity: string;
}

export interface PartsHarmonyScore {
  overall: number; // 1-10
  trend: 'improving' | 'stable' | 'declining';
  description: string;
  evidence: string[];
  growthAreas: string[];
  harmonyNarrative: string;
}

export interface PartsWorkInsight {
  partEvolutions: PartEvolution[];
  relationships: PartRelationship[];
  harmonyScore: PartsHarmonyScore;
  breakthroughMoments: string[];
  growthNarratives: string[];
}

const partMeanings = {
  'inner-critic': {
    role: 'Internal judge and evaluator',
    purpose: 'Protects from failure and maintains standards',
    growthPath: 'From harsh judgment to gentle guidance',
    commonPatterns: 'Perfectionism, self-doubt, high standards'
  },
  'inner-child': {
    role: 'Playful, creative, and authentic self',
    purpose: 'Brings joy, creativity, and spontaneity',
    growthPath: 'From wounded to playful and free',
    commonPatterns: 'Joy, creativity, vulnerability, playfulness'
  },
  'protector': {
    role: 'Guardian and safety manager',
    purpose: 'Keeps you safe from harm and threats',
    growthPath: 'From hypervigilance to balanced protection',
    commonPatterns: 'Vigilance, caution, boundary setting'
  },
  'manager': {
    role: 'Organizer and planner',
    purpose: 'Maintains order and achieves goals',
    growthPath: 'From rigid control to flexible guidance',
    commonPatterns: 'Planning, organizing, goal-setting'
  },
  'firefighter': {
    role: 'Emergency response system',
    purpose: 'Extinguishes emotional fires quickly',
    growthPath: 'From destructive to constructive coping',
    commonPatterns: 'Impulsive actions, numbing, escape'
  },
  'exile': {
    role: 'Wounded and vulnerable parts',
    purpose: 'Holds pain and trauma that needs healing',
    growthPath: 'From hidden to integrated and healed',
    commonPatterns: 'Sadness, fear, shame, isolation'
  },
  'self': {
    role: 'Core authentic self',
    purpose: 'Leads with compassion and wisdom',
    growthPath: 'From fragmented to integrated leadership',
    commonPatterns: 'Compassion, wisdom, calm, clarity'
  },
  'wounded-child': {
    role: 'Hurt inner child',
    purpose: 'Holds childhood pain and needs',
    growthPath: 'From wounded to healing and growing',
    commonPatterns: 'Vulnerability, need for care, healing'
  },
  'perfectionist': {
    role: 'High standards enforcer',
    purpose: 'Ensures excellence and avoids criticism',
    growthPath: 'From rigid perfection to healthy excellence',
    commonPatterns: 'High standards, fear of failure, detail focus'
  },
  'people-pleaser': {
    role: 'Harmony maintainer',
    purpose: 'Keeps relationships smooth and peaceful',
    growthPath: 'From self-sacrifice to healthy boundaries',
    commonPatterns: 'Approval seeking, conflict avoidance, caregiving'
  },
  'rebel': {
    role: 'Freedom fighter',
    purpose: 'Protects autonomy and challenges authority',
    growthPath: 'From destructive rebellion to healthy independence',
    commonPatterns: 'Defiance, independence, challenge to norms'
  },
  'caregiver': {
    role: 'Nurturer and supporter',
    purpose: 'Cares for others and provides support',
    growthPath: 'From over-giving to balanced care',
    commonPatterns: 'Nurturing, supporting, caring for others'
  },
  'achiever': {
    role: 'Success driver',
    purpose: 'Pursues goals and accomplishments',
    growthPath: 'From compulsive achievement to purposeful action',
    commonPatterns: 'Goal pursuit, accomplishment, drive'
  },
  'loner': {
    role: 'Solitude seeker',
    purpose: 'Provides space for reflection and independence',
    growthPath: 'From isolation to healthy solitude',
    commonPatterns: 'Solitude, independence, reflection'
  },
  'controller': {
    role: 'Control manager',
    purpose: 'Maintains order and predictability',
    growthPath: 'From rigid control to flexible management',
    commonPatterns: 'Control, order, predictability'
  }
};

export const analyzePartEvolutions = (checkins: any[]): PartEvolution[] => {
  if (checkins.length < 3) return [];

  const evolutions: PartEvolution[] = [];
  const sortedCheckins = checkins.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Split into early and recent periods
  const midPoint = Math.floor(sortedCheckins.length / 2);
  const earlyCheckins = sortedCheckins.slice(0, midPoint);
  const recentCheckins = sortedCheckins.slice(midPoint);

  const partStats = new Set<string>();
  checkins.forEach(checkin => {
    if (checkin.partId) partStats.add(checkin.partId);
  });

  partStats.forEach(partId => {
    const earlyPattern = getPartPattern(earlyCheckins, partId);
    const currentPattern = getPartPattern(recentCheckins, partId);
    
    const evolutionStory = generatePartEvolutionStory(partId, earlyPattern, currentPattern);
    const growthNarrative = generateGrowthNarrative(partId, earlyPattern, currentPattern);
    const breakthroughMoments = findPartBreakthroughMoments(sortedCheckins, partId);
    const currentTrend = determinePartTrend(earlyPattern, currentPattern);
    const harmonyScore = calculatePartHarmonyScore(partId, checkins);

    evolutions.push({
      partId,
      partName: getPartName(partId),
      earlyPattern,
      currentPattern,
      evolutionStory,
      growthNarrative,
      breakthroughMoments,
      currentTrend,
      harmonyScore
    });
  });

  return evolutions;
};

export const analyzePartRelationships = (checkins: any[]): PartRelationship[] => {
  if (checkins.length < 5) return [];

  const relationships: PartRelationship[] = [];
  const partCooccurrences: Record<string, Record<string, number>> = {};

  // Find parts that appear together
  for (let i = 0; i < checkins.length - 1; i++) {
    const current = checkins[i];
    const next = checkins[i + 1];
    
    if (current.partId && next.partId && current.partId !== next.partId) {
      if (!partCooccurrences[current.partId]) {
        partCooccurrences[current.partId] = {};
      }
      partCooccurrences[current.partId][next.partId] = 
        (partCooccurrences[current.partId][next.partId] || 0) + 1;
    }
  }

  // Analyze relationships
  Object.entries(partCooccurrences).forEach(([part1, cooccurrences]) => {
    Object.entries(cooccurrences).forEach(([part2, frequency]) => {
      const relationshipType = determineRelationshipType(part1, part2, frequency);
      const description = generateRelationshipDescription(part1, part2, relationshipType);
      const impact = generateRelationshipImpact(part1, part2, relationshipType);
      const growthOpportunity = generateRelationshipGrowthOpportunity(part1, part2, relationshipType);

      relationships.push({
        part1,
        part2,
        relationshipType,
        frequency,
        description,
        impact,
        growthOpportunity
      });
    });
  });

  return relationships.sort((a, b) => b.frequency - a.frequency).slice(0, 10);
};

export const calculatePartsHarmonyScore = (checkins: any[]): PartsHarmonyScore => {
  if (checkins.length === 0) {
    return {
      overall: 5,
      trend: 'stable',
      description: 'Begin your parts work journey',
      evidence: ['Start working with parts to build harmony'],
      growthAreas: ['Regular parts work', 'Self-compassion'],
      harmonyNarrative: 'Your parts are waiting to be discovered and integrated'
    };
  }

  // Calculate harmony indicators
  const partsWithData = checkins.filter(c => c.partId);
  const uniqueParts = new Set(partsWithData.map(c => c.partId));
  const partDiversity = uniqueParts.size;
  const consistency = partsWithData.length / checkins.length;
  
  let score = 5; // Base score
  
  // Adjust based on part diversity
  if (partDiversity > 5) score += 2;
  else if (partDiversity > 3) score += 1;
  
  // Adjust based on consistency
  if (consistency > 0.3) score += 2;
  else if (consistency > 0.1) score += 1;
  
  // Adjust based on positive mood correlation
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
  const positivePartCheckins = partsWithData.filter(c => positiveMoods.includes(c.mood));
  const positiveRatio = positivePartCheckins.length / partsWithData.length;
  
  if (positiveRatio > 0.6) score += 1;
  
  score = Math.min(10, Math.max(1, score));

  const trend = determineHarmonyTrend(checkins);
  const description = getHarmonyDescription(score);
  const evidence = getHarmonyEvidence(checkins, score);
  const growthAreas = getHarmonyGrowthAreas(score);
  const harmonyNarrative = generateHarmonyNarrative(checkins, score);

  return {
    overall: score,
    trend,
    description,
    evidence,
    growthAreas,
    harmonyNarrative
  };
};

export const generatePartsWorkInsights = (checkins: any[]): PartsWorkInsight => {
  const partEvolutions = analyzePartEvolutions(checkins);
  const relationships = analyzePartRelationships(checkins);
  const harmonyScore = calculatePartsHarmonyScore(checkins);
  const breakthroughMoments = findGlobalBreakthroughMoments(checkins);
  const growthNarratives = generateGrowthNarratives(partEvolutions, harmonyScore);

  return {
    partEvolutions,
    relationships,
    harmonyScore,
    breakthroughMoments,
    growthNarratives
  };
};

// Helper functions
const getPartPattern = (checkins: any[], partId: string): string => {
  const partCheckins = checkins.filter(c => c.partId === partId);
  
  if (partCheckins.length === 0) return 'not active';
  
  const moods = partCheckins.map(c => c.mood);
  const moodCounts: Record<string, number> = {};
  moods.forEach(mood => moodCounts[mood] = (moodCounts[mood] || 0) + 1);
  
  const dominantMood = Object.entries(moodCounts)
    .sort(([,a], [,b]) => b - a)[0];
  
  return `${dominantMood[0]} (${((dominantMood[1] / moods.length) * 100).toFixed(0)}%)`;
};

const generatePartEvolutionStory = (partId: string, early: string, recent: string): string => {
  const partInfo = partMeanings[partId as keyof typeof partMeanings];
  
  if (early === 'not active' && recent !== 'not active') {
    return `Your ${partInfo?.role || 'part'} has emerged - this is a breakthrough in self-awareness!`;
  }
  
  if (early === recent) {
    return `Your ${partInfo?.role || 'part'} shows consistent patterns, indicating stable integration`;
  }
  
  return `Your ${partInfo?.role || 'part'} has evolved from ${early} to ${recent}, showing growth in self-understanding`;
};

const generateGrowthNarrative = (partId: string, early: string, recent: string): string => {
  const partInfo = partMeanings[partId as keyof typeof partMeanings];
  
  if (early === 'not active' && recent !== 'not active') {
    return `You're beginning to work with your ${partInfo?.role || 'part'} - this is the start of integration`;
  }
  
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
  const recentIsPositive = positiveMoods.some(mood => recent.includes(mood));
  
  if (recentIsPositive) {
    return `Your ${partInfo?.role || 'part'} is finding harmony - this shows healthy integration`;
  }
  
  return `Your ${partInfo?.role || 'part'} is teaching you about ${partInfo?.growthPath || 'growth'}`;
};

const findPartBreakthroughMoments = (checkins: any[], partId: string): string[] => {
  const moments: string[] = [];
  
  for (let i = 1; i < checkins.length; i++) {
    const prev = checkins[i-1];
    const curr = checkins[i];
    
    const prevHasPart = prev.partId === partId;
    const currHasPart = curr.partId === partId;
    
    if (!prevHasPart && currHasPart) {
      moments.push(`First worked with ${getPartName(partId)} on ${new Date(curr.date).toLocaleDateString()}`);
    }
  }
  
  return moments.slice(0, 3);
};

const determinePartTrend = (early: string, recent: string): 'improving' | 'stable' | 'fluctuating' | 'declining' => {
  if (early === 'not active' && recent !== 'not active') return 'improving';
  if (early === recent) return 'stable';
  
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
  const earlyIsPositive = positiveMoods.some(mood => early.includes(mood));
  const recentIsPositive = positiveMoods.some(mood => recent.includes(mood));
  
  if (!earlyIsPositive && recentIsPositive) return 'improving';
  if (earlyIsPositive && !recentIsPositive) return 'declining';
  return 'fluctuating';
};

const calculatePartHarmonyScore = (partId: string, checkins: any[]): number => {
  const partCheckins = checkins.filter(c => c.partId === partId);
  if (partCheckins.length === 0) return 5;
  
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
  const positiveCount = partCheckins.filter(c => positiveMoods.includes(c.mood)).length;
  const positiveRatio = positiveCount / partCheckins.length;
  
  return Math.round(positiveRatio * 10);
};

const determineRelationshipType = (part1: string, part2: string, frequency: number): 'conflict' | 'support' | 'neutral' | 'collaboration' => {
  // Define known relationships
  const knownRelationships: Record<string, Record<string, string>> = {
    'inner-critic': {
      'inner-child': 'conflict',
      'perfectionist': 'collaboration',
      'self': 'support'
    },
    'protector': {
      'exile': 'support',
      'firefighter': 'collaboration',
      'self': 'support'
    },
    'manager': {
      'firefighter': 'conflict',
      'achiever': 'collaboration',
      'self': 'support'
    }
  };
  
  const relationship = knownRelationships[part1]?.[part2] || 
                     knownRelationships[part2]?.[part1] || 'neutral';
  
  return relationship as 'conflict' | 'support' | 'neutral' | 'collaboration';
};

const generateRelationshipDescription = (part1: string, part2: string, type: string): string => {
  const part1Name = getPartName(part1);
  const part2Name = getPartName(part2);
  
  switch (type) {
    case 'conflict':
      return `${part1Name} and ${part2Name} often struggle to work together`;
    case 'support':
      return `${part1Name} and ${part2Name} naturally support each other`;
    case 'collaboration':
      return `${part1Name} and ${part2Name} work well together`;
    default:
      return `${part1Name} and ${part2Name} have a neutral relationship`;
  }
};

const generateRelationshipImpact = (part1: string, part2: string, type: string): string => {
  switch (type) {
    case 'conflict':
      return 'This tension can create internal struggle and mixed messages';
    case 'support':
      return 'This harmony creates internal alignment and clarity';
    case 'collaboration':
      return 'This partnership amplifies your strengths';
    default:
      return 'This relationship provides balance and perspective';
  }
};

const generateRelationshipGrowthOpportunity = (part1: string, part2: string, type: string): string => {
  switch (type) {
    case 'conflict':
      return `Help ${getPartName(part1)} and ${getPartName(part2)} find common ground`;
    case 'support':
      return `Strengthen this natural alliance`;
    case 'collaboration':
      return `Leverage this partnership for greater growth`;
    default:
      return `Explore how these parts can work together`;
  }
};

const determineHarmonyTrend = (checkins: any[]): 'improving' | 'stable' | 'declining' => {
  if (checkins.length < 4) return 'stable';
  
  const recent = checkins.slice(-Math.floor(checkins.length / 2));
  const earlier = checkins.slice(0, Math.floor(checkins.length / 2));
  
  const recentParts = recent.filter(c => c.partId).length;
  const earlierParts = earlier.filter(c => c.partId).length;
  
  if (recentParts > earlierParts * 1.2) return 'improving';
  if (recentParts < earlierParts * 0.8) return 'declining';
  return 'stable';
};

const getHarmonyDescription = (score: number): string => {
  if (score >= 8) return 'Exceptional parts harmony - your inner system is well-integrated';
  if (score >= 6) return 'Good parts harmony - you work well with your inner parts';
  if (score >= 4) return 'Developing parts harmony - you\'re building integration';
  return 'Beginning parts harmony journey - every interaction builds integration';
};

const getHarmonyEvidence = (checkins: any[], score: number): string[] => {
  const evidence: string[] = [];
  
  const partsWithData = checkins.filter(c => c.partId);
  if (partsWithData.length > 10) evidence.push(`${partsWithData.length} parts interactions`);
  
  const uniqueParts = new Set(partsWithData.map(c => c.partId));
  if (uniqueParts.size > 3) evidence.push(`${uniqueParts.size} different parts engaged`);
  
  const positiveMoods = ['happy', 'excited', 'grateful', 'calm'];
  const positivePartCheckins = partsWithData.filter(c => positiveMoods.includes(c.mood));
  if (positivePartCheckins.length > partsWithData.length * 0.5) {
    evidence.push('Positive mood with parts work');
  }
  
  return evidence.length > 0 ? evidence : ['Starting your parts work journey'];
};

const getHarmonyGrowthAreas = (score: number): string[] => {
  if (score >= 8) return ['Maintain this harmony', 'Share insights with others'];
  if (score >= 6) return ['Increase parts work', 'Explore new parts'];
  if (score >= 4) return ['Regular parts work', 'Self-compassion practice'];
  return ['Start parts work', 'Practice self-compassion'];
};

const generateHarmonyNarrative = (checkins: any[], score: number): string => {
  const partsWithData = checkins.filter(c => c.partId);
  
  if (partsWithData.length === 0) {
    return 'Your parts are waiting to be discovered and integrated';
  }
  
  if (score >= 8) {
    return 'Your inner system is working in beautiful harmony';
  }
  
  if (score >= 6) {
    return 'You\'re developing a healthy relationship with your parts';
  }
  
  return 'You\'re beginning to understand and work with your inner parts';
};

const findGlobalBreakthroughMoments = (checkins: any[]): string[] => {
  const moments: string[] = [];
  
  if (checkins.length > 0) {
    const firstPartCheckin = checkins.find(c => c.partId);
    if (firstPartCheckin) {
      moments.push(`First parts work: ${new Date(firstPartCheckin.date).toLocaleDateString()}`);
    }
  }
  
  // Find when parts work became more frequent
  for (let i = 1; i < checkins.length; i++) {
    const prev = checkins[i-1];
    const curr = checkins[i];
    
    if (!prev.partId && curr.partId) {
      moments.push(`Deeper parts work: ${new Date(curr.date).toLocaleDateString()}`);
      break;
    }
  }
  
  return moments.slice(0, 3);
};

const generateGrowthNarratives = (evolutions: PartEvolution[], harmony: PartsHarmonyScore): string[] => {
  const narratives: string[] = [];
  
  // Add harmony-based narratives
  if (harmony.overall >= 7) {
    narratives.push('Your parts are working together beautifully');
  }
  
  // Add evolution-based narratives
  const improvingParts = evolutions.filter(e => e.currentTrend === 'improving');
  if (improvingParts.length > 0) {
    narratives.push(`${improvingParts.length} parts are showing positive growth`);
  }
  
  return narratives.slice(0, 3);
};

const getPartName = (partId: string): string => {
  const partNames: Record<string, string> = {
    'inner-critic': 'Inner Critic',
    'inner-child': 'Inner Child',
    'protector': 'Protector',
    'manager': 'Manager',
    'firefighter': 'Firefighter',
    'exile': 'Exile',
    'self': 'Self',
    'wounded-child': 'Wounded Child',
    'perfectionist': 'Perfectionist',
    'people-pleaser': 'People Pleaser',
    'rebel': 'Rebel',
    'caregiver': 'Caregiver',
    'achiever': 'Achiever',
    'loner': 'Loner',
    'controller': 'Controller',
  };
  
  return partNames[partId] || partId;
}; 