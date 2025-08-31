import AsyncStorage from '@react-native-async-storage/async-storage';
import { analyzeEmotionalTrends } from './patternAnalysis';
import { calculateGrowthMetrics } from './emotionalGrowthTracker';

interface CheckinData {
  date: string;
  mood: string;
  hour: number;
  minute: number;
  reflection?: string;
  thoughts?: string;
  isPrivate?: boolean; // Per-entry privacy control
}

interface PatternArc {
  theme: string;
  startDate: string;
  endDate: string;
  description: string;
  emotionalRange: string[];
  growthInsight: string;
}

interface TherapistSummary {
  generatedDate: string;
  dateRange: { start: string; end: string };
  totalEntries: number;
  privateEntries: number;
  patternArcs: PatternArc[];
  emotionalJourney: string;
  growthThemes: string[];
  therapeuticInsights: string[];
  recommendations: string[];
}

// Analyze entries to find emotional pattern arcs
function identifyPatternArcs(checkins: CheckinData[]): PatternArc[] {
  const arcs: PatternArc[] = [];
  
  if (checkins.length < 3) return arcs;
  
  // Sort by date
  const sorted = [...checkins].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  // Identify mood clusters and transitions
  let currentArc: PatternArc | null = null;
  let arcMoods: string[] = [];
  let arcStartIndex = 0;
  
  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    if (entry.isPrivate) continue; // Skip private entries
    
    if (!currentArc) {
      currentArc = {
        theme: '',
        startDate: entry.date,
        endDate: entry.date,
        description: '',
        emotionalRange: [entry.mood],
        growthInsight: ''
      };
      arcMoods = [entry.mood];
      arcStartIndex = i;
    } else {
      arcMoods.push(entry.mood);
      currentArc.endDate = entry.date;
      currentArc.emotionalRange = [...new Set(arcMoods)];
      
      // Check if arc is complete (significant shift or end of data)
      const shouldCompleteArc = 
        i === sorted.length - 1 || 
        arcMoods.length >= 5 ||
        (i - arcStartIndex >= 7 && hasEmotionalShift(arcMoods));
      
      if (shouldCompleteArc) {
        // Analyze the arc
        currentArc.theme = identifyArcTheme(arcMoods, sorted.slice(arcStartIndex, i + 1));
        currentArc.description = generateArcDescription(currentArc);
        currentArc.growthInsight = generateGrowthInsight(currentArc, arcMoods);
        
        arcs.push(currentArc);
        currentArc = null;
        arcMoods = [];
      }
    }
  }
  
  return arcs;
}

function hasEmotionalShift(moods: string[]): boolean {
  if (moods.length < 3) return false;
  
  const positiveModds = ['happy', 'calm', 'excited', 'grateful'];
  const negativeModds = ['sad', 'angry', 'anxious', 'stressed', 'overwhelmed'];
  
  const firstThird = moods.slice(0, Math.floor(moods.length / 3));
  const lastThird = moods.slice(-Math.floor(moods.length / 3));
  
  const firstPositive = firstThird.filter(m => positiveModds.includes(m)).length / firstThird.length;
  const lastPositive = lastThird.filter(m => positiveModds.includes(m)).length / lastThird.length;
  
  return Math.abs(firstPositive - lastPositive) > 0.5;
}

function identifyArcTheme(moods: string[], entries: CheckinData[]): string {
  // Analyze text content for themes
  const allText = entries
    .filter(e => !e.isPrivate)
    .map(e => `${e.reflection || ''} ${e.thoughts || ''}`)
    .join(' ')
    .toLowerCase();
  
  // Theme detection based on keywords and mood patterns
  if (allText.includes('work') || allText.includes('job') || allText.includes('career')) {
    return 'Professional Growth';
  } else if (allText.includes('relationship') || allText.includes('family') || allText.includes('friend')) {
    return 'Relational Dynamics';
  } else if (allText.includes('health') || allText.includes('sleep') || allText.includes('exercise')) {
    return 'Physical Wellbeing';
  } else if (moods.filter(m => ['anxious', 'stressed', 'overwhelmed'].includes(m)).length > moods.length * 0.5) {
    return 'Stress Management';
  } else if (moods.filter(m => ['happy', 'grateful', 'excited'].includes(m)).length > moods.length * 0.5) {
    return 'Joy Cultivation';
  } else {
    return 'Self-Discovery';
  }
}

function generateArcDescription(arc: PatternArc): string {
  const duration = Math.floor(
    (new Date(arc.endDate).getTime() - new Date(arc.startDate).getTime()) / 
    (1000 * 60 * 60 * 24)
  );
  
  return `A ${duration}-day journey through ${arc.emotionalRange.join(', ')} emotions, exploring themes of ${arc.theme.toLowerCase()}.`;
}

function generateGrowthInsight(arc: PatternArc, moods: string[]): string {
  const uniqueMoods = new Set(moods).size;
  const emotionalRange = arc.emotionalRange.length;
  
  if (emotionalRange >= 5) {
    return 'This period shows rich emotional complexity and deep self-exploration.';
  } else if (uniqueMoods === 1) {
    return `Sustained ${moods[0]} state suggests either stability or potential stuckness.`;
  } else if (arc.theme === 'Stress Management') {
    return 'Working through challenging emotions with growing awareness.';
  } else {
    return 'Developing emotional flexibility and adaptive capacity.';
  }
}

function generateEmotionalJourney(checkins: CheckinData[]): string {
  if (checkins.length === 0) return 'Journey just beginning.';
  
  const nonPrivate = checkins.filter(c => !c.isPrivate);
  const firstMood = nonPrivate[0]?.mood;
  const lastMood = nonPrivate[nonPrivate.length - 1]?.mood;
  
  if (firstMood === lastMood) {
    return `A journey of deepening understanding, returning to ${firstMood} with new perspective.`;
  } else {
    return `An evolution from ${firstMood} to ${lastMood}, showing growth through change.`;
  }
}

function identifyGrowthThemes(checkins: CheckinData[], metrics: any): string[] {
  const themes: string[] = [];
  
  if (metrics?.emotionalHonestyScore > 70) {
    themes.push('Developing authentic self-expression');
  }
  if (metrics?.vocabularyDiversity > 60) {
    themes.push('Expanding emotional vocabulary');
  }
  if (metrics?.patternRecognitionScore > 50) {
    themes.push('Growing pattern awareness');
  }
  if (metrics?.reflectionDepthScore > 60) {
    themes.push('Deepening introspective capacity');
  }
  
  return themes;
}

function generateTherapeuticInsights(checkins: CheckinData[], arcs: PatternArc[]): string[] {
  const insights: string[] = [];
  
  // Analyze overall trajectory
  const moodCounts: Record<string, number> = {};
  checkins.filter(c => !c.isPrivate).forEach(c => {
    moodCounts[c.mood] = (moodCounts[c.mood] || 0) + 1;
  });
  
  const dominantMood = Object.entries(moodCounts)
    .sort((a, b) => b[1] - a[1])[0]?.[0];
  
  if (dominantMood) {
    insights.push(`Primary emotional state has been ${dominantMood}, which may indicate ${
      ['happy', 'grateful', 'calm'].includes(dominantMood) 
        ? 'a strong foundation of wellbeing'
        : 'an area for gentle attention and support'
    }.`);
  }
  
  if (arcs.length > 0) {
    insights.push(`Identified ${arcs.length} distinct emotional chapters, each offering unique growth opportunities.`);
  }
  
  return insights;
}

function generateRecommendations(metrics: any, themes: string[]): string[] {
  const recommendations: string[] = [];
  
  if (metrics?.emotionalHonestyScore < 50) {
    recommendations.push('Practice naming emotions more precisely when they arise');
  }
  if (metrics?.reflectionDepthScore < 40) {
    recommendations.push('Try exploring the "why" behind your emotions in reflections');
  }
  if (themes.includes('Stress Management')) {
    recommendations.push('Consider incorporating stress-reduction practices alongside journaling');
  }
  
  recommendations.push('Continue regular check-ins to deepen self-understanding');
  
  return recommendations;
}

export async function generateTherapistSummary(checkins: CheckinData[]): Promise<TherapistSummary> {
  if (checkins.length === 0) {
    return {
      generatedDate: new Date().toISOString(),
      dateRange: { start: '', end: '' },
      totalEntries: 0,
      privateEntries: 0,
      patternArcs: [],
      emotionalJourney: 'No entries yet.',
      growthThemes: [],
      therapeuticInsights: [],
      recommendations: ['Begin your journey with your first check-in.']
    };
  }
  
  // Sort checkins
  const sorted = [...checkins].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  
  // Calculate metrics for insights
  const metrics = await calculateGrowthMetrics(checkins);
  
  // Generate analysis
  const arcs = identifyPatternArcs(sorted);
  const journey = generateEmotionalJourney(sorted);
  const themes = identifyGrowthThemes(sorted, metrics);
  const insights = generateTherapeuticInsights(sorted, arcs);
  const recommendations = generateRecommendations(metrics, themes);
  
  return {
    generatedDate: new Date().toISOString(),
    dateRange: {
      start: sorted[0].date,
      end: sorted[sorted.length - 1].date
    },
    totalEntries: checkins.length,
    privateEntries: checkins.filter(c => c.isPrivate).length,
    patternArcs: arcs,
    emotionalJourney: journey,
    growthThemes: themes,
    therapeuticInsights: insights,
    recommendations
  };
}

export function formatTherapistSummary(summary: TherapistSummary): string {
  const startDate = new Date(summary.dateRange.start).toLocaleDateString();
  const endDate = new Date(summary.dateRange.end).toLocaleDateString();
  
  let formatted = `THERAPEUTIC SUMMARY REPORT
Generated: ${new Date(summary.generatedDate).toLocaleDateString()}
Period: ${startDate} to ${endDate}
Total Entries: ${summary.totalEntries} (${summary.privateEntries} marked private)

EMOTIONAL JOURNEY
${summary.emotionalJourney}

PATTERN ARCS
${summary.patternArcs.map((arc, i) => `
${i + 1}. ${arc.theme}
   ${arc.description}
   Growth Insight: ${arc.growthInsight}
`).join('\n')}

GROWTH THEMES
${summary.growthThemes.map(theme => `• ${theme}`).join('\n')}

THERAPEUTIC INSIGHTS
${summary.therapeuticInsights.map(insight => `• ${insight}`).join('\n')}

RECOMMENDATIONS
${summary.recommendations.map(rec => `• ${rec}`).join('\n')}

---
This summary was generated to support therapeutic work and personal growth.
Private entries were excluded from analysis while still contributing to overall patterns.`;
  
  return formatted;
}