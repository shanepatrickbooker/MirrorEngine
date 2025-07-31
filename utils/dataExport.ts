import { Platform, Share } from 'react-native';

interface CheckinData {
  date: string;
  mood: string;
  hour: number;
  minute: number;
  reflection?: string;
  thoughts?: string;
}

const moods = [
  { emoji: '😊', value: 'happy', label: 'Happy' },
  { emoji: '😔', value: 'sad', label: 'Sad' },
  { emoji: '😰', value: 'anxious', label: 'Anxious' },
  { emoji: '😡', value: 'angry', label: 'Angry' },
  { emoji: '😌', value: 'calm', label: 'Calm' },
  { emoji: '🤩', value: 'excited', label: 'Excited' },
  { emoji: '😣', value: 'stressed', label: 'Stressed' },
  { emoji: '😴', value: 'tired', label: 'Tired' },
  { emoji: '🙏', value: 'grateful', label: 'Grateful' },
  { emoji: '🥵', value: 'overwhelmed', label: 'Overwhelmed' },
];

function getMoodLabel(moodValue: string): string {
  const mood = moods.find(m => m.value === moodValue);
  return mood ? mood.label : moodValue;
}

// Main export function for React Native
export async function exportWithShare(checkins: CheckinData[], format: 'json' | 'csv'): Promise<void> {
  let content: string;
  let filename: string;
  
  if (format === 'json') {
    const exportData = {
      exportDate: new Date().toISOString(),
      appName: 'OWNLY',
      version: '0.0.1',
      totalCheckins: checkins.length,
      checkins: checkins.map(checkin => ({
        ...checkin,
        moodLabel: getMoodLabel(checkin.mood),
      })),
    };
    content = JSON.stringify(exportData, null, 2);
    filename = `ownly-export-${new Date().toISOString().split('T')[0]}.json`;
  } else {
    // CSV format
    const headers = ['Date', 'Time', 'Mood', 'Mood Label', 'Reflection', 'Thoughts'];
    const rows = checkins.map(checkin => {
      const date = new Date(checkin.date);
      const dateStr = date.toLocaleDateString();
      const timeStr = date.toLocaleTimeString();
      
      return [
        dateStr,
        timeStr,
        checkin.mood,
        getMoodLabel(checkin.mood),
        checkin.reflection ? `"${checkin.reflection.replace(/"/g, '""')}"` : '',
        checkin.thoughts ? `"${checkin.thoughts.replace(/"/g, '""')}"` : '',
      ].join(',');
    });
    
    content = [headers.join(','), ...rows].join('\n');
    filename = `ownly-export-${new Date().toISOString().split('T')[0]}.csv`;
  }
  
  // Use React Native Share API
  try {
    await Share.share({
      message: content,
      title: `Export Mood Data - ${filename}`,
    });
  } catch (error) {
    console.error('Error sharing:', error);
  }
}