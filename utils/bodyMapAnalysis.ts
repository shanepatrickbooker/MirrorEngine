export interface BodyMapPattern {
  zone: string;
  frequency: number; // 0-100 percentage
  dominantSensation: string;
  patternDescription: string;
  emotionalConnection: string;
  actionableInsight: string;
  growthNarrative: string;
}

export interface BodyMapEvolution {
  zone: string;
  earlyPattern: string;
  currentPattern: string;
  evolutionStory: string;
  breakthroughMoments: string[];
  currentTrend: 'improving' | 'stable' | 'fluctuating' | 'declining';
}

export interface BodyAwarenessScore {
  overall: number; // 1-10
  trend: 'improving' | 'stable' | 'declining';
  description: string;
  evidence: string[];
  growthAreas: string[];
}

export interface BodyMapInsight {
  patternAnalysis: BodyMapPattern[];
  evolutionStories: BodyMapEvolution[];
  awarenessScore: BodyAwarenessScore;
  breakthroughMoments: string[];
  actionableGuidance: string[];
}

const zoneMeanings = {
  head: {
    emotionalConnection: 'Mental processing, thoughts, and cognitive load',
    commonPatterns: 'Tension from overthinking, clarity from meditation, activation from creativity'
  },
  neck: {
    emotionalConnection: 'Communication, expression, and vulnerability',
    commonPatterns: 'Tightness from unexpressed feelings, activation from speaking truth'
  },
  shoulders: {
    emotionalConnection: 'Responsibility, burden, and support',
    commonPatterns: 'Heaviness from carrying too much, activation from setting boundaries'
  },
  chest: {
    emotionalConnection: 'Emotions, heart, and core feelings',
    commonPatterns: 'Heaviness from sadness, activation from joy, movement from processing'
  },
  stomach: {
    emotionalConnection: 'Gut feelings, intuition, and core safety',
    commonPatterns: 'Butterflies from excitement, heaviness from anxiety, quiet from peace'
  },
  arms: {
    emotionalConnection: 'Action, reaching out, and boundaries',
    commonPatterns: 'Activation from taking action, heaviness from feeling stuck'
  },
  legs: {
    emotionalConnection: 'Grounding, movement, and foundation',
    commonPatterns: 'Activation from moving forward, heaviness from feeling stuck'
  }
};

const sensationMeanings = {
  activated: {
    description: 'Energy, movement, and responsiveness',
    emotionalContext: 'Often indicates engagement, excitement, or processing',
    growthOpportunity: 'Channel this energy into positive action'
  },
  heavy: {
    description: 'Weight, burden, and density',
    emotionalContext: 'May indicate stress, sadness, or feeling overwhelmed',
    growthOpportunity: 'Practice self-compassion and identify what can be released'
  },
  moving: {
    description: 'Flow, change, and transformation',
    emotionalContext: 'Suggests emotional processing and growth',
    growthOpportunity: 'Trust the process and allow natural flow'
  },
  quiet: {
    description: 'Calm, stillness, and peace',
    emotionalContext: 'Indicates contentment, rest, or integration',
    growthOpportunity: 'Savor this state and develop practices to return to it'
  }
};

export const analyzeBodyMapPatterns = (bodyMaps: any[]): BodyMapPattern[] => {
  if (bodyMaps.length === 0) return [];

  const patterns: BodyMapPattern[] = [];
  const zoneStats: Record<string, { count: number; sensations: Record<string, number> }> = {};

  // Calculate statistics for each zone
  bodyMaps.forEach(map => {
    map.zones.forEach((zone: any) => {
      if (!zoneStats[zone.area]) {
        zoneStats[zone.area] = { count: 0, sensations: {} };
      }
      zoneStats[zone.area].count++;
      zoneStats[zone.area].sensations[zone.sensation] = 
        (zoneStats[zone.area].sensations[zone.sensation] || 0) + 1;
    });
  });

  // Generate patterns for each zone
  Object.entries(zoneStats).forEach(([zone, stats]) => {
    const frequency = (stats.count / bodyMaps.length) * 100;
    const dominantSensation = Object.entries(stats.sensations)
      .sort(([,a], [,b]) => b - a)[0][0];
    
    const zoneInfo = zoneMeanings[zone as keyof typeof zoneMeanings] || {
      emotionalConnection: 'This area holds your unique patterns',
      commonPatterns: 'Your body wisdom is speaking'
    };

    const sensationInfo = sensationMeanings[dominantSensation as keyof typeof sensationMeanings] || {
      description: 'Your unique sensation pattern',
      emotionalContext: 'This sensation has meaning for you',
      growthOpportunity: 'Explore what this sensation is telling you'
    };

    const patternDescription = frequency > 70 
      ? `Your ${zone} carries ${dominantSensation} energy ${frequency.toFixed(0)}% of the time`
      : frequency > 40
      ? `Your ${zone} shows ${dominantSensation} patterns ${frequency.toFixed(0)}% of the time`
      : `Your ${zone} occasionally holds ${dominantSensation} energy`;

    const emotionalConnection = `${zoneInfo.emotionalConnection}. ${sensationInfo.emotionalContext}`;

    const actionableInsight = frequency > 60
      ? `Try ${getActionableSuggestion(zone, dominantSensation)} on days when you notice this pattern`
      : `Notice when your ${zone} feels ${dominantSensation} - what\'s happening in your life?`;

    const growthNarrative = frequency > 50
      ? `Your ${zone} is teaching you about ${sensationInfo.growthOpportunity.toLowerCase()}`
      : `Your ${zone} shows diverse patterns, indicating emotional flexibility`;

    patterns.push({
      zone,
      frequency,
      dominantSensation,
      patternDescription,
      emotionalConnection,
      actionableInsight,
      growthNarrative
    });
  });

  return patterns.sort((a, b) => b.frequency - a.frequency);
};

export const analyzeBodyMapEvolution = (bodyMaps: any[]): BodyMapEvolution[] => {
  if (bodyMaps.length < 3) return [];

  const evolutions: BodyMapEvolution[] = [];
  const sortedMaps = bodyMaps.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  
  // Split into early and recent periods
  const midPoint = Math.floor(sortedMaps.length / 2);
  const earlyMaps = sortedMaps.slice(0, midPoint);
  const recentMaps = sortedMaps.slice(midPoint);

  const zoneStats = new Set<string>();
  bodyMaps.forEach(map => map.zones.forEach((zone: any) => zoneStats.add(zone.area)));

  zoneStats.forEach(zone => {
    const earlyPattern = getZonePattern(earlyMaps, zone);
    const recentPattern = getZonePattern(recentMaps, zone);
    
    const evolutionStory = generateEvolutionStory(zone, earlyPattern, recentPattern);
    const breakthroughMoments = findBreakthroughMoments(sortedMaps, zone);
    const currentTrend = determineTrend(earlyPattern, recentPattern);

    evolutions.push({
      zone,
      earlyPattern,
      currentPattern: recentPattern,
      evolutionStory,
      breakthroughMoments,
      currentTrend
    });
  });

  return evolutions;
};

export const calculateBodyAwarenessScore = (bodyMaps: any[]): BodyAwarenessScore => {
  if (bodyMaps.length === 0) {
    return {
      overall: 5,
      trend: 'stable',
      description: 'Begin your body awareness journey',
      evidence: ['Start mapping to build awareness'],
      growthAreas: ['Regular body mapping', 'Mindful body scans']
    };
  }

  // Calculate awareness indicators
  const consistency = bodyMaps.length / 30; // Maps per day over 30 days
  const detailLevel = bodyMaps.reduce((sum, map) => sum + map.zones.length, 0) / bodyMaps.length;
  const variety = new Set(bodyMaps.reduce((acc: string[], map: any) => acc.concat(map.zones.map((z: any) => z.area)), [])).size;
  
  let score = 5; // Base score
  
  // Adjust based on consistency
  if (consistency > 0.5) score += 2;
  else if (consistency > 0.2) score += 1;
  
  // Adjust based on detail
  if (detailLevel > 2) score += 2;
  else if (detailLevel > 1) score += 1;
  
  // Adjust based on variety
  if (variety > 5) score += 1;
  
  score = Math.min(10, Math.max(1, score));

  const trend = determineAwarenessTrend(bodyMaps);
  const description = getAwarenessDescription(score);
  const evidence = getAwarenessEvidence(bodyMaps, score);
  const growthAreas = getAwarenessGrowthAreas(score);

  return {
    overall: score,
    trend,
    description,
    evidence,
    growthAreas
  };
};

export const generateBodyMapInsights = (bodyMaps: any[]): BodyMapInsight => {
  const patternAnalysis = analyzeBodyMapPatterns(bodyMaps);
  const evolutionStories = analyzeBodyMapEvolution(bodyMaps);
  const awarenessScore = calculateBodyAwarenessScore(bodyMaps);
  const breakthroughMoments = findGlobalBreakthroughMoments(bodyMaps);
  const actionableGuidance = generateActionableGuidance(patternAnalysis, awarenessScore);

  return {
    patternAnalysis,
    evolutionStories,
    awarenessScore,
    breakthroughMoments,
    actionableGuidance
  };
};

// Helper functions
const getZonePattern = (maps: any[], zone: string): string => {
  const zoneMaps = maps.filter(map => 
    map.zones.some((z: any) => z.area === zone)
  );
  
  if (zoneMaps.length === 0) return 'not mapped';
  
  const sensations = zoneMaps.reduce((acc: string[], map: any) => 
    acc.concat(map.zones.filter((z: any) => z.area === zone).map((z: any) => z.sensation)), []
  );
  
  const sensationCounts: Record<string, number> = {};
  sensations.forEach((s: string) => sensationCounts[s] = (sensationCounts[s] || 0) + 1);
  
  const dominant = Object.entries(sensationCounts)
    .sort(([,a], [,b]) => b - a)[0];
  
  return `${dominant[0]} (${((dominant[1] / sensations.length) * 100).toFixed(0)}%)`;
};

const generateEvolutionStory = (zone: string, early: string, recent: string): string => {
  if (early === 'not mapped' && recent !== 'not mapped') {
    return `You've begun to notice your ${zone} - this is a breakthrough in body awareness!`;
  }
  
  if (early === recent) {
    return `Your ${zone} shows consistent patterns, indicating stable body wisdom`;
  }
  
  return `Your ${zone} has evolved from ${early} to ${recent}, showing growth in body awareness`;
};

const findBreakthroughMoments = (maps: any[], zone: string): string[] => {
  const moments: string[] = [];
  
  for (let i = 1; i < maps.length; i++) {
    const prev = maps[i-1];
    const curr = maps[i];
    
    const prevHasZone = prev.zones.some((z: any) => z.area === zone);
    const currHasZone = curr.zones.some((z: any) => z.area === zone);
    
    if (!prevHasZone && currHasZone) {
      moments.push(`First noticed ${zone} on ${new Date(curr.timestamp).toLocaleDateString()}`);
    }
  }
  
  return moments.slice(0, 3); // Limit to 3 most recent
};

const determineTrend = (early: string, recent: string): 'improving' | 'stable' | 'fluctuating' | 'declining' => {
  if (early === 'not mapped' && recent !== 'not mapped') return 'improving';
  if (early === recent) return 'stable';
  return 'fluctuating';
};

const getActionableSuggestion = (zone: string, sensation: string): string => {
  const suggestions: Record<string, Record<string, string>> = {
    head: {
      activated: 'mindful breathing exercises',
      heavy: 'gentle head and neck stretches',
      moving: 'journaling or creative expression',
      quiet: 'savor this mental clarity'
    },
    shoulders: {
      activated: 'shoulder rolls and stretches',
      heavy: 'progressive muscle relaxation',
      moving: 'dance or movement practice',
      quiet: 'maintain this ease'
    },
    chest: {
      activated: 'heart-opening stretches',
      heavy: 'gentle chest expansion',
      moving: 'emotional processing time',
      quiet: 'breathe into this peace'
    },
    stomach: {
      activated: 'gentle abdominal breathing',
      heavy: 'warm compress or gentle massage',
      moving: 'trust your gut feelings',
      quiet: 'honor this inner calm'
    }
  };
  
  return suggestions[zone]?.[sensation] || 'gentle body awareness practice';
};

const determineAwarenessTrend = (maps: any[]): 'improving' | 'stable' | 'declining' => {
  if (maps.length < 4) return 'stable';
  
  const recent = maps.slice(-Math.floor(maps.length / 2));
  const earlier = maps.slice(0, Math.floor(maps.length / 2));
  
  const recentAvg = recent.reduce((sum, map) => sum + map.zones.length, 0) / recent.length;
  const earlierAvg = earlier.reduce((sum, map) => sum + map.zones.length, 0) / earlier.length;
  
  if (recentAvg > earlierAvg * 1.2) return 'improving';
  if (recentAvg < earlierAvg * 0.8) return 'declining';
  return 'stable';
};

const getAwarenessDescription = (score: number): string => {
  if (score >= 8) return 'Exceptional body awareness - you\'re deeply attuned to your body\'s wisdom';
  if (score >= 6) return 'Good body awareness - you regularly check in with your body';
  if (score >= 4) return 'Developing body awareness - you\'re building this important skill';
  return 'Beginning body awareness journey - every mapping builds this skill';
};

const getAwarenessEvidence = (maps: any[], score: number): string[] => {
  const evidence: string[] = [];
  
  if (maps.length > 10) evidence.push(`${maps.length} body maps completed`);
  if (score >= 6) evidence.push('Consistent body checking');
  if (maps.some(m => m.zones.length > 2)) evidence.push('Detailed body awareness');
  
  return evidence.length > 0 ? evidence : ['Starting your body awareness journey'];
};

const getAwarenessGrowthAreas = (score: number): string[] => {
  if (score >= 8) return ['Maintain this awareness', 'Share insights with others'];
  if (score >= 6) return ['Increase mapping frequency', 'Notice subtle sensations'];
  if (score >= 4) return ['Regular body mapping', 'Mindful body scans'];
  return ['Start daily body mapping', 'Practice mindful breathing'];
};

const findGlobalBreakthroughMoments = (maps: any[]): string[] => {
  const moments: string[] = [];
  
  if (maps.length > 0) {
    moments.push(`First body map: ${new Date(maps[0].timestamp).toLocaleDateString()}`);
  }
  
  // Find when mapping became more detailed
  for (let i = 1; i < maps.length; i++) {
    if (maps[i].zones.length > maps[i-1].zones.length + 1) {
      moments.push(`Deeper awareness: ${new Date(maps[i].timestamp).toLocaleDateString()}`);
      break;
    }
  }
  
  return moments.slice(0, 3);
};

const generateActionableGuidance = (patterns: BodyMapPattern[], awareness: BodyAwarenessScore): string[] => {
  const guidance: string[] = [];
  
  // Add awareness-based guidance
  if (awareness.overall < 6) {
    guidance.push('Practice daily body mapping to build awareness');
  }
  
  // Add pattern-based guidance
  const highFrequencyPatterns = patterns.filter(p => p.frequency > 60);
  highFrequencyPatterns.forEach(pattern => {
    guidance.push(pattern.actionableInsight);
  });
  
  return guidance.slice(0, 5); // Limit to 5 items
}; 