export interface TherapeuticHelpContent {
  title: string;
  content: string;
  tips?: string[];
  relatedFeatures?: string[];
}

export const THERAPEUTIC_HELP_CONTENT: Record<string, TherapeuticHelpContent> = {
  // Core Features
  mood_tracking: {
    title: 'Understanding Your Moods',
    content: `Your emotions are like weather patterns - they change throughout the day and give you valuable information about what's happening inside you.

**Why track moods?**
Research shows that simply noticing and naming our emotions can reduce stress, improve emotional regulation, and help us make better decisions.

**The Gentle Approach:**
Instead of just recording "good" or "bad" days, OWNLY helps you explore the full spectrum of your emotional experience. Every emotion has wisdom to share - even the difficult ones.

**Remember:** There are no "right" or "wrong" moods. Every emotion has wisdom to share with you.`,
    tips: [
      'Start with just 2-3 check-ins per week',
      'Notice patterns without trying to change them',
      'Be kind to yourself when emotions are intense',
      'Remember: all emotions are temporary'
    ],
    relatedFeatures: ['Body Mapping', 'Parts Work', 'Insights']
  },

  body_mapping: {
    title: 'Your Body\'s Wisdom',
    content: `Your body and mind are deeply connected - they're not separate parts of you, but one integrated system.

**The Body Holds Emotions:**
Have you ever felt butterflies in your stomach when nervous, or a heavy feeling in your chest when sad? These aren't just metaphors - your body literally holds your emotional experiences.

**Body Mapping Helps You:**
• Notice where emotions live in your body
• Understand your body's unique language
• Develop deeper self-awareness
• Connect physical sensations to emotional states

**Why This Matters:**
When you can identify where emotions live in your body, you can respond to stress more effectively, recognize early warning signs, and develop more compassionate self-care practices.`,
    tips: [
      'Start with areas that feel most obvious',
      'There are no "right" or "wrong" sensations',
      'Your body\'s language is unique to you',
      'Be patient as you learn to listen'
    ],
    relatedFeatures: ['Mood Tracking', 'Parts Work', 'Sensation Picker']
  },

  parts_work: {
    title: 'Meeting Your Parts',
    content: `You are not just one person - you're a beautiful constellation of different parts, each with their own needs, fears, and gifts.

**What Are Parts?**
Think of yourself as having different aspects:
• An Inner Critic that wants you to do well
• An Inner Child that brings joy and creativity
• A Protector that keeps you safe
• A Wise Self that knows what's best for you
• And many more unique to you

**The IFS Approach:**
OWNLY is inspired by Internal Family Systems (IFS) therapy, which teaches that all parts have good intentions, even difficult parts are trying to help, and healing happens through understanding, not fighting.

**How OWNLY Supports Parts Work:**
• Helps you identify which parts are active
• Shows patterns in how parts interact
• Provides gentle guidance for self-compassion
• Celebrates the wisdom of all your parts`,
    tips: [
      'All parts are welcome here',
      'Even "difficult" parts have wisdom',
      'You don\'t need to change parts, just understand them',
      'Self-compassion is the foundation'
    ],
    relatedFeatures: ['Mood Tracking', 'Body Mapping', 'Insights']
  },

  insights: {
    title: 'Reading Your Patterns',
    content: `Your check-ins create a beautiful map of your inner world - patterns that reveal your unique emotional landscape.

**What Patterns Reveal:**
• What triggers different emotional states
• How your body responds to various emotions
• Which parts of you are most active
• Your natural rhythms and cycles
• Growth and progress over time

**OWNLY's Gentle Analysis:**
We look for patterns with curiosity, not judgment:
• No "good" or "bad" patterns
• Every pattern has wisdom to share
• Insights are invitations to understand, not change
• Your growth is celebrated at every stage

**How to Read Your Insights:**
• Start with what feels most true to you
• Notice what surprises or comforts you
• Remember: insights are suggestions, not rules
• Trust your own wisdom above all`,
    tips: [
      'Patterns emerge over time - be patient',
      'Focus on understanding, not changing',
      'Your insights are unique to you',
      'Celebrate small moments of awareness'
    ],
    relatedFeatures: ['Mood Tracking', 'Parts Work', 'Growth Garden']
  },

  voice_recording: {
    title: 'Your Voice Matters',
    content: `Sometimes feelings are too complex for words. Your voice carries emotion and nuance that written text might miss.

**Why Voice Recording?**
• Speaking can be therapeutic and natural
• Your voice captures emotional tone and intensity
• It can feel more personal and authentic
• Sometimes it's easier to speak than type

**How It Works:**
• Record up to 2 minutes of your thoughts
• You can transcribe to text or keep as audio
• Your recordings are completely private
• Speak as if to a trusted friend

**Remember:** There's no pressure to be eloquent or profound. Just speak from your heart.`,
    tips: [
      'Speak naturally, as if to a friend',
      'You can always add text later',
      'No one else will hear your recordings',
      'Trust what comes naturally'
    ],
    relatedFeatures: ['Mood Tracking', 'Memory Vault', 'Photo Upload']
  },

  photo_upload: {
    title: 'Capturing Moments',
    content: `Images can capture feelings and moments that words might miss. Visual memories help track your journey and show your environment and context.

**Why Photos Matter:**
• Images capture the context of your emotions
• Visual memories can be powerful triggers for reflection
• Photos show your environment and circumstances
• They become part of your growth story

**What to Capture:**
• Your surroundings when you're feeling a certain way
• Objects that bring you comfort or joy
• Places that hold emotional significance
• Moments that feel worth remembering

**Remember:** There are no rules about what to photograph. Trust your instincts about what feels meaningful to you.`,
    tips: [
      'Trust your instincts about what to capture',
      'Photos don\'t need to be perfect',
      'Focus on what feels meaningful to you',
      'Your visual story is unique'
    ],
    relatedFeatures: ['Mood Tracking', 'Memory Vault', 'Voice Recording']
  },

  memory_vault: {
    title: 'Your Memory Vault',
    content: `Your Memory Vault is a special place to revisit meaningful moments from your journey - insights, breakthroughs, and moments of growth.

**What Goes in Your Vault:**
• Breakthrough insights and realizations
• Moments of self-compassion and growth
• Patterns you've discovered about yourself
• Quotes or thoughts that resonate deeply
• Photos and voice recordings that feel significant

**Why It Matters:**
• Reminds you of your progress and growth
• Provides comfort during difficult times
• Celebrates your journey and wisdom
• Creates a personal library of self-understanding

**How to Use It:**
• Visit when you need encouragement
• Add entries that feel meaningful to you
• Let it grow naturally over time
• Trust your instincts about what belongs there`,
    tips: [
      'Trust your instincts about what to save',
      'Visit your vault when you need encouragement',
      'Let it grow naturally over time',
      'Celebrate your unique journey'
    ],
    relatedFeatures: ['Insights', 'Voice Recording', 'Photo Upload']
  },

  growth_garden: {
    title: 'Your Growth Garden',
    content: `Your Growth Garden is a beautiful visualization of your emotional journey. Each element represents real progress in your growth and self-understanding.

**What Your Garden Shows:**
• Each check-in is like planting a seed
• Patterns become flowers and trees
• Breakthroughs create new growth
• Your journey creates a unique landscape

**How to Read Your Garden:**
• Different elements represent different aspects of your journey
• Growth patterns show your progress over time
• Colors and shapes reflect your emotional landscape
• The overall picture tells the story of your growth

**Remember:** Every plant in your garden represents real growth and learning. Your garden is as unique as you are.`,
    tips: [
      'Your garden is unique to your journey',
      'Growth happens at your own pace',
      'Every element has meaning',
      'Celebrate your unique landscape'
    ],
    relatedFeatures: ['Insights', 'Mood Tracking', 'Memory Vault']
  },

  quarterly_review: {
    title: 'Reflecting on Growth',
    content: `Quarterly reviews help you step back and see the bigger picture of your journey. They're opportunities to celebrate growth and understand patterns over time.

**What Quarterly Reviews Offer:**
• A broader perspective on your emotional journey
• Celebration of growth and progress
• Understanding of seasonal patterns
• Reflection on themes and insights
• Planning for continued growth

**How to Approach Reviews:**
• Be gentle with yourself during reflection
• Focus on understanding, not judging
• Celebrate small moments of growth
• Trust that every experience contributes to your journey

**Remember:** Reviews are invitations to understand yourself better, not evaluations of your worth or progress.`,
    tips: [
      'Approach reviews with curiosity, not judgment',
      'Celebrate all forms of growth',
      'Trust your unique journey',
      'Remember: every experience has value'
    ],
    relatedFeatures: ['Insights', 'Memory Vault', 'Growth Garden']
  },

  rest_mode: {
    title: 'Rest Mode - A Gentle Space',
    content: `Rest Mode creates a gentle space when you need to pause growth tracking. Your entries won't show metrics or patterns - just pure witnessing without evaluation.

**When to Use Rest Mode:**
• During difficult or overwhelming times
• When you need a break from analysis
• When you want to focus on simple presence
• When growth tracking feels like pressure

**What Rest Mode Does:**
• Removes growth metrics and pattern analysis
• Focuses on simple, gentle check-ins
• Provides a safe space for difficult emotions
• Honors your need for rest and recovery

**Remember:** Rest Mode is not giving up - it's honoring your need for gentleness. Growth continues even in rest.`,
    tips: [
      'Rest Mode honors your need for gentleness',
      'Growth continues even in rest',
      'You can turn it off anytime',
      'Trust your instincts about when you need it'
    ],
    relatedFeatures: ['Mood Tracking', 'Body Mapping', 'Voice Recording']
  },

  time_river: {
    title: 'Your Emotional Journey',
    content: `The Time River is a beautiful visualization of your emotional journey over time. Think of it as a flowing river that represents your inner world.

**What the River Shows:**
• **River Width:** How flexible your emotional range is
• **River Color:** Your dominant mood patterns
• **Flow Speed:** How quickly your emotions change
• **Tributaries:** Personal insights and breakthroughs
• **Pools:** Calm periods of reflection and rest
• **Rapids:** Intense periods of growth and change

**Reading Your River:**
• Scroll horizontally to explore your journey from past to present
• Tap any segment to see detailed insights from that time
• Notice how your river has changed and grown
• Celebrate the unique flow of your emotional landscape

**The River Metaphor:**
Like a real river, your emotional journey has natural rhythms:
• Sometimes it flows gently through calm pools
• Sometimes it rushes through rapids of change
• Tributaries join the main flow with new insights
• The river widens as you develop emotional flexibility

**Remember:** Every river is unique, just like your emotional journey. There's no "right" way for your river to flow.`,
    tips: [
      'Your river is unique to your journey',
      'Every segment has meaning and wisdom',
      'Growth shows as widening and deepening',
      'Trust the natural flow of your emotions'
    ],
    relatedFeatures: ['Energy Topology', 'Memory Vault', 'Growth Tracking']
  },

  privacy_safety: {
    title: 'Your Privacy & Safety',
    content: `Your emotional journey is deeply personal, and we believe you should have complete control over your data.

**Your Privacy Matters:**
• All data is stored locally on your device
• No data is shared without your explicit permission
• You can export or delete your data anytime
• We don't track or analyze your personal information

**Safety Features:**
• Rest Mode for difficult times
• Private entries that stay on your device
• Secure data encryption
• No pressure to share anything you're not ready for

**Your Control:**
• Choose what to track and what to skip
• Decide which insights to explore
• Control who sees your therapeutic summaries
• Set your own pace and boundaries

**Building Trust:**
We believe healing happens in safe spaces. OWNLY is designed to be a gentle, private companion on your journey - never a source of pressure or judgment.`,
    tips: [
      'You can skip any feature that doesn\'t feel right',
      'Rest Mode is always available when you need it',
      'Your data belongs to you completely',
      'Trust your instincts about what to share'
    ],
    relatedFeatures: ['Rest Mode', 'Mood Tracking', 'Memory Vault']
  }
};

export function getTherapeuticHelpContent(key: string): TherapeuticHelpContent | null {
  return THERAPEUTIC_HELP_CONTENT[key] || null;
}

export function getAllHelpTopics(): string[] {
  return Object.keys(THERAPEUTIC_HELP_CONTENT);
} 