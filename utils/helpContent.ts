export interface HelpContent {
  title: string;
  content: string;
  tips?: string[];
  related?: string[];
}

export const HELP_CONTENT: Record<string, HelpContent> = {
  // Check-in Flow
  emotion_selection: {
    title: "Checking In With Yourself",
    content: "Choose the emotion that best describes how you're feeling right now. If you're feeling multiple emotions, pick the strongest one.",
    tips: [
      "There's no wrong answer",
      "Trust your first instinct", 
      "You can add more detail later"
    ],
    related: ["Voice recording", "Text reflection"]
  },

  voice_recording: {
    title: "Speaking Your Thoughts",
    content: "Sometimes it's easier to speak than type. Talk naturally about what you're feeling. Your voice can capture nuances that words might miss.",
    tips: [
      "You have up to 2 minutes",
      "You can transcribe or keep as audio",
      "No one else will hear this",
      "Speak as if to a trusted friend"
    ],
    related: ["Text reflection", "Memory Vault"]
  },

  text_reflection: {
    title: "Adding Your Thoughts",
    content: "Add any thoughts you'd like to remember. This is just for you - write whatever feels right, whether it's a sentence or a paragraph.",
    tips: [
      "This is completely private",
      "Write as much or as little as you want",
      "You can always add more later",
      "Trust what comes naturally"
    ],
    related: ["Voice recording", "Memory Vault"]
  },

  insight_prompts: {
    title: "Personalized Reflection",
    content: "These prompts are tailored to your patterns and help you explore deeper aspects of your experience. They're suggestions, not requirements.",
    tips: [
      "You can skip any prompt",
      "These get more relevant over time",
      "They're based on your own patterns",
      "Trust your own wisdom"
    ],
    related: ["Themes", "Quarterly reviews"]
  },

  // Settings
  rest_mode: {
    title: "Rest Mode",
    content: "A gentle space when you need to pause growth tracking. Your entries won't show metrics or patterns - just pure witnessing without evaluation.",
    tips: [
      "Perfect for difficult times",
      "You can turn it off anytime",
      "Your data is still saved",
      "Growth continues even in rest"
    ],
    related: ["Enhanced AI", "Privacy settings"]
  },

  enhanced_ai: {
    title: "Enhanced AI Mode",
    content: "Deeper pattern analysis for more nuanced insights. The AI looks for subtle connections and offers more detailed reflections.",
    tips: [
      "Requires more data to be effective",
      "Insights become more personal over time",
      "You can toggle this on/off",
      "Works best with regular check-ins"
    ],
    related: ["Rest Mode", "Quarterly reviews"]
  },

  therapeutic_export: {
    title: "Therapeutic Summary",
    content: "Generate a clinician-friendly report of your growth patterns and emotional themes. Perfect for sharing with therapists or counselors.",
    tips: [
      "Written in therapeutic language",
      "Highlights growth patterns",
      "Respects your privacy",
      "Can be shared with professionals"
    ],
    related: ["Data export", "Privacy settings"]
  },

  default_entry_privacy: {
    title: "Default Entry Privacy",
    content: "Choose whether new check-ins start as private or open to AI analysis. Private entries stay completely local, while open entries enable pattern detection.",
    tips: [
      "You can change individual entries",
      "Private entries stay on device only",
      "Open entries enable insights",
      "Your choice, your control"
    ],
    related: ["Privacy settings", "Enhanced AI"]
  },

  clear_all_data: {
    title: "Clear All Data",
    content: "Permanently delete all your check-ins, settings, and saved data. This action cannot be undone - use with caution.",
    tips: [
      "This action is permanent",
      "Consider exporting first",
      "You can start fresh anytime",
      "Your privacy is protected"
    ],
    related: ["Data export", "Privacy settings"]
  },

  daily_reminder: {
    title: "Daily Check-in Reminders",
    content: "Set a daily reminder to check in with yourself. Choose a time that works for your routine and energy levels.",
    tips: [
      "Choose a consistent time",
      "Gentle reminders, not pressure",
      "You can skip any day",
      "Builds a sustainable practice"
    ],
    related: ["Gentle nudges", "Emotional check-ins"]
  },

  gentle_nudges: {
    title: "Gentle Nudges",
    content: "Receive gentle reminders when your reflection depth decreases. These help you maintain your practice without pressure.",
    tips: [
      "Based on your patterns",
      "Gentle, not pushy",
      "You can turn them off",
      "Supports your practice"
    ],
    related: ["Daily reminders", "Emotional check-ins"]
  },

  emotional_checkins: {
    title: "Emotional Check-ins",
    content: "Context-aware wellness reminders that adapt to your emotional patterns. The app learns when you might benefit from reflection.",
    tips: [
      "Adapts to your patterns",
      "Respects your boundaries",
      "Timing is everything",
      "Supports emotional awareness"
    ],
    related: ["Daily reminders", "Gentle nudges"]
  },

  feature_unlocks: {
    title: "Feature Unlocks",
    content: "New features emerge as you continue your practice. These progressive unlocks reveal deeper ways to explore your emotional landscape.",
    tips: [
      "Features unlock naturally",
      "Based on your engagement",
      "No pressure to unlock",
      "Each feature adds value"
    ],
    related: ["Progressive features", "Growth journey"]
  },

  paradox_detection: {
    title: "Paradox Detection",
    content: "Notice when your chosen emotion doesn't match your words. This helps you become more aware of emotional contradictions.",
    tips: [
      "Gentle observations, not judgments",
      "Helps with emotional awareness",
      "You can ignore suggestions",
      "Supports authentic expression"
    ],
    related: ["Enhanced AI", "Self-awareness"]
  },

  pattern_recognition: {
    title: "Pattern Recognition",
    content: "Discover recurring themes in your reflections. The AI identifies patterns that might not be obvious at first glance.",
    tips: [
      "Patterns emerge over time",
      "You can name your themes",
      "Helps with self-understanding",
      "Supports growth awareness"
    ],
    related: ["Themes", "Quarterly reviews"]
  },

  feature_insights: {
    title: "Feature Insights",
    content: "Discover hidden features and pro tips as you use the app. These insights help you get the most from your reflection practice.",
    tips: [
      "Insights appear after use",
      "Celebrates your curiosity",
      "No pressure to explore",
      "Enhances your experience"
    ],
    related: ["Discovery hints", "App exploration"]
  },

  sound_effects: {
    title: "Sound Effects",
    content: "Gentle ambient sounds and interaction feedback that enhance your reflection experience without being distracting.",
    tips: [
      "Subtle, not overwhelming",
      "You can adjust volume",
      "Different sounds for different moods",
      "Creates a calming atmosphere"
    ],
    related: ["Haptic feedback", "Ambient sounds"]
  },

  haptic_feedback: {
    title: "Haptic Feedback",
    content: "Gentle vibrations that provide tactile feedback for interactions. This creates a more immersive and responsive experience.",
    tips: [
      "Subtle tactile feedback",
      "Enhances interaction feel",
      "You can turn it off",
      "Supports mindful engagement"
    ],
    related: ["Sound effects", "Interaction design"]
  },

  about_mirrorengine: {
    title: "About OWNLY",
    content: "OWNLY is a consciousness development platform that appears as a mental wellness app. It supports authentic emotional growth through progressive depth.",
    tips: [
      "All data stays on your device",
      "No social features or comparison",
      "Focuses on genuine growth",
      "Respects your privacy completely"
    ],
    related: ["Privacy", "Data export"]
  },

  onboarding_revisit: {
    title: "Revisit Onboarding",
    content: "Take the onboarding tour again to refresh your understanding of OWNLY features and customize your experience.",
    tips: [
      "Your current data will be preserved",
      "You can update your initial preferences",
      "Learn about features you might have missed",
      "Perfect for returning users"
    ],
    related: ["Settings", "Feature discovery"]
  },

  data_export: {
    title: "Exporting Your Data",
    content: "Download all your data in a readable format. Choose between raw data (for analysis) or therapeutic summary (for sharing with professionals).",
    tips: [
      "Your data stays on your device",
      "Therapeutic summary is clinician-friendly",
      "Raw data includes everything",
      "You can export anytime"
    ],
    related: ["Privacy settings", "Memory Vault"]
  },

  memory_vault: {
    title: "Memory Vault",
    content: "Your saved insights appear here. Star moments that feel meaningful - they tend to resurface at exactly the right time.",
    tips: [
      "Star insights that resonate",
      "Add personal notes to remember why",
      "Search through your saved insights",
      "These become your personal wisdom"
    ],
    related: ["Starring insights", "Search function"]
  },

  time_river: {
    title: "Time River",
    content: "Your emotional journey visualized as a flowing river. The river's width shows your emotional range, color reflects your dominant mood, and flow speed indicates how quickly your emotions change.",
    tips: [
      "Scroll horizontally to explore your journey",
      "Tap segments to see detailed insights",
      "Wider rivers show emotional flexibility",
      "Tributaries represent personal insights",
      "Pools indicate calm reflection periods",
      "Rapids show intense emotional periods"
    ],
    related: ["Emotional patterns", "Growth tracking", "Progress insights"]
  },

  // Quarterly Review
  quarterly_overview: {
    title: "Quarterly Reflection",
    content: "Every 3 months, take time to reflect on your growth journey. This helps you see patterns and choose your direction for the next season.",
    tips: [
      "There's no rush - take your time",
      "Honest reflection leads to growth",
      "You can save and return later",
      "This is for you, not performance"
    ],
    related: ["Themes", "Growth words"]
  },

  season_behind: {
    title: "The Season Behind You",
    content: "Reflect on the emotional patterns of the past 3 months. What themes emerged? What did you learn about yourself?",
    tips: [
      "Look for recurring emotions",
      "Notice what triggered growth",
      "Celebrate your resilience",
      "Be gentle with challenges"
    ],
    related: ["Themes", "Pattern recognition"]
  },

  growth_words: {
    title: "Choosing Growth Words",
    content: "Select qualities you want to cultivate in the coming season. These words become touchstones for your growth journey.",
    tips: [
      "Choose words that resonate",
      "Think about what you need now",
      "These can guide daily choices",
      "You can change them anytime"
    ],
    related: ["Quarterly reflection", "Personal growth"]
  },

  // Themes
  themes: {
    title: "Understanding Themes",
    content: "Themes are patterns in your reflections that help you see what's present in your life. They emerge naturally from your check-ins.",
    tips: [
      "Themes emerge naturally",
      "You can name them yourself",
      "Archive themes when they're complete",
      "They show your growth journey"
    ],
    related: ["Pattern recognition", "Quarterly reviews"]
  },

  pattern_naming: {
    title: "Naming Your Patterns",
    content: "Give names to recurring themes in your reflections. This helps you recognize them in real-time and understand your patterns better.",
    tips: [
      "Choose names that feel right",
      "These are for your understanding",
      "You can rename anytime",
      "Names help with recognition"
    ],
    related: ["Themes", "Self-awareness"]
  },

  // Progress & Insights
  progress_metrics: {
    title: "Your Growth Journey",
    content: "These patterns show your unique emotional landscape over time. Growth isn't linear - every pattern has meaning.",
    tips: [
      "Growth isn't always upward",
      "Challenges are part of growth",
      "Your patterns are unique",
      "Trust your journey"
    ],
    related: ["Quarterly reviews", "Themes"]
  },

  connection_insights: {
    title: "Theme Relationships",
    content: "See how different themes in your life connect and influence each other. These relationships often point to your core growth areas.",
    tips: [
      "Look for unexpected connections",
      "These reveal deeper patterns",
      "Understanding leads to choice",
      "Every connection has meaning"
    ],
    related: ["Themes", "Quarterly reviews"]
  },

  // General
  privacy: {
    title: "Your Privacy",
    content: "All your data stays on your device. We can't see your entries, and nothing is shared unless you choose to export it.",
    tips: [
      "Your data never leaves your device",
      "You control what gets shared",
      "Export only when you want to",
      "Your privacy is our priority"
    ],
    related: ["Data export", "Settings"]
  },

  search: {
    title: "Searching Your Insights",
    content: "Find specific moments or themes in your reflections. Search by emotion, keywords, or dates to rediscover important insights.",
    tips: [
      "Search by emotion or keywords",
      "Use dates to find specific periods",
      "Your search is private",
      "Rediscover forgotten insights"
    ],
    related: ["Memory Vault", "Data export"]
  },

  quarterly_archive: {
    title: "Quarterly Review Archive",
    content: "Access all your seasonal reflections and growth journey. Each quarterly review captures your emotional patterns, challenges, and intentions for the coming season.",
    tips: [
      "Reviews are organized by season",
      "Tap any review to see full content",
      "You can delete reviews if needed",
      "These show your growth over time"
    ],
    related: ["Quarterly reviews", "Growth tracking", "Seasonal reflection"]
  }
};

export function getHelpContent(key: string): HelpContent | null {
  return HELP_CONTENT[key] || null;
} 