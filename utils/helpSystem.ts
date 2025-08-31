import AsyncStorage from '@react-native-async-storage/async-storage';

// Help system storage keys
const HELP_KEYS = {
  TOOLTIPS_SHOWN: 'help_tooltips_shown',
  GUIDED_JOURNEY_PROGRESS: 'guided_journey_progress',
  FEATURE_UNLOCKS: 'feature_unlocks',
  LAST_CHECKIN: 'last_checkin_date',
  HELP_CARDS_SHOWN: 'help_cards_shown',
} as const;

// Tooltip identifiers
export const TOOLTIP_IDS = {
  MOOD_SELECTION: 'mood_selection',
  BODY_MAPPING: 'body_mapping',
  PARTS_WORK: 'parts_work',
  INSIGHTS: 'insights',
  VOICE_RECORDING: 'voice_recording',
  PHOTO_UPLOAD: 'photo_upload',
  PROGRESS_SCREEN: 'progress_screen',
  HISTORY_VIEW: 'history_view',
  BODY_ZONE: 'body_zone',
  SENSATION_PICKER: 'sensation_picker',
  MOOD_CHART: 'mood_chart',
  GROWTH_GARDEN: 'growth_garden',
  MEMORY_VAULT: 'memory_vault',
  QUARTERLY_REVIEW: 'quarterly_review',
} as const;

// Progressive tooltip content
export const PROGRESSIVE_TOOLTIPS = {
  [TOOLTIP_IDS.MOOD_SELECTION]: {
    title: 'Understanding Your Moods',
    content: 'Tap here to explore how you\'re feeling right now. Every emotion has wisdom to share with you.',
  },
  [TOOLTIP_IDS.BODY_MAPPING]: {
    title: 'Your Body\'s Wisdom',
    content: 'Tap here to explore how your body holds emotions. Your body has its own language for what you\'re feeling.',
  },
  [TOOLTIP_IDS.PARTS_WORK]: {
    title: 'Meeting Your Parts',
    content: 'Tap here to meet the different parts of yourself. Each part has its own needs and wisdom.',
  },
  [TOOLTIP_IDS.INSIGHTS]: {
    title: 'Discovering Patterns',
    content: 'Tap here to see what patterns emerge from your check-ins. Your insights are unique to you.',
  },
  [TOOLTIP_IDS.VOICE_RECORDING]: {
    title: 'Your Voice Matters',
    content: 'Tap here to record your thoughts. Sometimes speaking feels more natural than writing.',
  },
  [TOOLTIP_IDS.PHOTO_UPLOAD]: {
    title: 'Capturing Moments',
    content: 'Tap here to add a photo. Images can capture feelings and moments that words might miss.',
  },
  [TOOLTIP_IDS.PROGRESS_SCREEN]: {
    title: 'Your Growth Journey',
    content: 'Tap here to see your progress over time. Every check-in contributes to your growth.',
  },
  [TOOLTIP_IDS.HISTORY_VIEW]: {
    title: 'Your Story',
    content: 'Tap here to revisit your past check-ins. Your journey is worth remembering.',
  },
  [TOOLTIP_IDS.BODY_ZONE]: {
    title: 'Body Awareness',
    content: 'Tap on areas where you feel sensations. Your body holds important information about your emotions.',
  },
  [TOOLTIP_IDS.SENSATION_PICKER]: {
    title: 'Describing Sensations',
    content: 'Choose words that describe how this area feels. There are no right or wrong sensations.',
  },
  [TOOLTIP_IDS.MOOD_CHART]: {
    title: 'Your Mood Patterns',
    content: 'This chart shows your mood over time. Notice the natural rhythms in your emotional landscape.',
  },
  [TOOLTIP_IDS.GROWTH_GARDEN]: {
    title: 'Your Growth Garden',
    content: 'This visualization shows your emotional growth. Each element represents real progress in your journey.',
  },
  [TOOLTIP_IDS.MEMORY_VAULT]: {
    title: 'Your Memory Vault',
    content: 'Tap here to revisit meaningful moments from your journey. Your memories are precious.',
  },
  [TOOLTIP_IDS.QUARTERLY_REVIEW]: {
    title: 'Reflecting on Growth',
    content: 'Tap here to review your journey over time. These reflections help you see how far you\'ve come.',
  },
} as const;

// Guided journey content
export const GUIDED_JOURNEY_CONTENT = {
  day1: {
    title: 'Understanding Your Moods',
    subtitle: 'Day 1 of Your Journey',
    content: `Welcome to your first day of emotional awareness! 

Today, we'll explore how to track your moods gently and meaningfully.

**Why track moods?**
Your emotions are like weather patterns - they change throughout the day and give you valuable information about what's happening inside you.

**How it works:**
• Choose the mood that best describes how you're feeling
• Add a brief reflection if you'd like (optional)
• Notice patterns over time

**Remember:** There are no "right" or "wrong" moods. Every emotion has wisdom to share with you.`,
    action: 'Start your first mood check-in',
    icon: '🌤️'
  },
  day2: {
    title: 'Your Body\'s Wisdom',
    subtitle: 'Day 2 of Your Journey',
    content: `Today, we'll explore the amazing connection between your emotions and your body.

**The body-mind connection:**
Your body holds emotions in different ways:
• Shoulders might carry stress
• Chest might hold joy or sadness
• Stomach might feel anxiety or excitement

**Body mapping helps you:**
• Notice where emotions live in your body
• Understand your body's unique language
• Develop deeper self-awareness

**Try it:** After selecting your mood, tap on areas of your body where you feel sensations.`,
    action: 'Explore body mapping',
    icon: '🧘'
  },
  day3: {
    title: 'Meeting Your Parts',
    subtitle: 'Day 3 of Your Journey',
    content: `Today, we'll meet the different parts of yourself that make you who you are.

**What are parts?**
Think of yourself as having different aspects:
• An Inner Critic that wants you to do well
• An Inner Child that brings joy and creativity
• A Protector that keeps you safe
• And many more...

**Parts work helps you:**
• Understand your inner world better
• Develop compassion for all parts of yourself
• Find harmony between different aspects

**Remember:** All parts have good intentions, even if their methods aren't always helpful.`,
    action: 'Meet your parts',
    icon: '🌟'
  },
  day4: {
    title: 'Finding Patterns',
    subtitle: 'Day 4 of Your Journey',
    content: `Today, we'll explore the patterns that emerge from your check-ins.

**Patterns reveal:**
• What triggers different moods
• How your body responds to emotions
• Which parts of you are most active
• Your growth and progress over time

**Insights help you:**
• Understand yourself better
• Make informed choices about self-care
• Celebrate your progress
• Identify areas for growth

**Look for:** Recurring themes, mood shifts, and breakthrough moments.`,
    action: 'Explore your patterns',
    icon: '🔍'
  },
  day5: {
    title: 'Growing Your Garden',
    subtitle: 'Day 5 of Your Journey',
    content: `Today, we'll explore the beautiful visualizations that show your growth.

**Your Growth Garden:**
• Each check-in is like planting a seed
• Patterns become flowers and trees
• Breakthroughs create new growth
• Your journey creates a unique landscape

**Visualizations help you:**
• See your progress at a glance
• Celebrate your growth
• Understand your patterns visually
• Feel proud of your journey

**Remember:** Every plant in your garden represents real growth and learning.`,
    action: 'Visit your garden',
    icon: '🌱'
  },
  day6: {
    title: 'Your Voice Matters',
    subtitle: 'Day 6 of Your Journey',
    content: `Today, we'll explore ways to express yourself beyond words.

**Voice Recording:**
• Sometimes feelings are too complex for words
• Your voice carries emotion and nuance
• Speaking can be therapeutic
• You can transcribe or keep it as audio

**Photo Upload:**
• Images can capture moments and feelings
• Visual memories help track your journey
• Photos can show your environment and context
• They become part of your growth story

**Try both:** See which feels more natural for you.`,
    action: 'Try voice or photo',
    icon: '🎤'
  },
  day7: {
    title: 'Celebrating Progress',
    subtitle: 'Day 7 of Your Journey',
    content: `Congratulations! You've completed your first week of emotional awareness.

**What you've learned:**
• How to track your moods meaningfully
• The wisdom your body holds
• The different parts that make you whole
• The patterns in your emotional landscape
• Ways to express yourself authentically

**Your journey continues:**
• Keep checking in regularly
• Notice new patterns as they emerge
• Celebrate every moment of awareness
• Be gentle with yourself

**You're doing amazing work!** 🌟`,
    action: 'Continue your journey',
    icon: '🎉'
  }
};

// Therapeutic guide content
export const THERAPEUTIC_GUIDE_CONTENT = {
  whyTrackMoods: {
    title: 'Why Track Moods?',
    content: `**The Science of Emotional Awareness**

Research shows that people who practice emotional awareness experience:
• Better mental health outcomes
• Improved relationships
• Enhanced decision-making
• Greater self-compassion

**How Mood Tracking Helps:**

**1. Pattern Recognition**
When you track your moods, you begin to see patterns that were invisible before. You might notice that certain situations trigger specific emotions, or that your mood follows daily rhythms.

**2. Emotional Intelligence**
Regular mood tracking builds your emotional vocabulary and helps you understand the nuances of your feelings. You learn to distinguish between similar emotions like anxiety and excitement.

**3. Self-Compassion**
Seeing your emotional patterns helps you develop compassion for yourself. You realize that your emotions make sense given your circumstances and experiences.

**4. Proactive Self-Care**
With awareness comes the ability to take care of yourself proactively. You can recognize early warning signs and take action before emotions become overwhelming.

**Remember:** This isn't about judging your emotions or trying to change them. It's about understanding them with curiosity and kindness.`,
    icon: '🧠'
  },
  bodyMindConnection: {
    title: 'Body-Mind Connection',
    content: `**Your Body Speaks Your Emotions**

Your body and mind are deeply connected. Every emotion you experience has a physical component, and every physical sensation can influence your emotional state.

**How Body Mapping Works:**

**1. Emotional Somatization**
When you experience emotions, your body responds:
• Anxiety might create tension in your shoulders
• Joy might feel like warmth in your chest
• Sadness might feel like heaviness in your limbs
• Excitement might create butterflies in your stomach

**2. The Wisdom of Sensations**
Your body sensations carry important information:
• They can alert you to emotions you weren't aware of
• They can help you understand the intensity of your feelings
• They can guide you toward what you need

**3. Building Body Awareness**
Regular body mapping helps you:
• Develop a deeper connection with your body
• Recognize early signs of stress or overwhelm
• Understand your body's unique language
• Practice self-care that addresses both body and mind

**4. Healing Through Awareness**
Simply noticing body sensations can be healing. When you bring awareness to tension or discomfort, you often find that it begins to shift naturally.

**Try This:** Take a moment to scan your body right now. What sensations do you notice? What might they be telling you?`,
    icon: '🧘'
  },
  partsWorkBasics: {
    title: 'Parts Work Basics',
    content: `**Understanding Internal Family Systems (IFS)**

Parts work is based on the understanding that we all have different aspects of ourselves that serve different functions. Think of yourself as having an internal family, where each part has a role and purpose.

**Key Concepts:**

**1. All Parts Are Welcome**
Every part of you developed for a good reason. Even parts that seem problematic (like an Inner Critic) were trying to protect you or help you in some way.

**2. The Self**
At your core, you have a Self that is:
• Calm and compassionate
• Curious and creative
• Confident and courageous
• Connected and clear

**3. Common Parts You Might Meet:**

**The Inner Critic**
• Purpose: Wants you to do well and avoid failure
• Growth: Learning to guide gently instead of judging harshly

**The Inner Child**
• Purpose: Brings joy, creativity, and playfulness
• Growth: Learning to express needs and receive care

**The Protector**
• Purpose: Keeps you safe from harm
• Growth: Learning to protect without being overly cautious

**The Manager**
• Purpose: Helps you plan and achieve goals
• Growth: Learning to guide without controlling

**4. Working with Parts**
• Approach each part with curiosity and compassion
• Ask what they're trying to help you with
• Help them find healthier ways to serve their purpose
• Create harmony between different parts

**Remember:** You don't need to change your parts - just help them work together better.`,
    icon: '🌟'
  },
  readingPatterns: {
    title: 'Reading Your Patterns',
    content: `**Understanding Your Emotional Landscape**

Your check-ins create a rich tapestry of information about your emotional life. Learning to read these patterns helps you understand yourself better and make informed choices.

**Key Patterns to Notice:**

**1. Mood Patterns**
• **Frequency:** How often do you experience each mood?
• **Triggers:** What situations or thoughts precede certain moods?
• **Duration:** How long do different moods typically last?
• **Transitions:** How do your moods shift throughout the day?

**2. Body Patterns**
• **Consistent areas:** Which parts of your body hold emotions most often?
• **Sensation types:** Do you tend toward tension, warmth, heaviness, or movement?
• **Emotional-body connections:** Which emotions show up in which body areas?

**3. Parts Patterns**
• **Active parts:** Which parts of you are most present?
• **Part relationships:** How do different parts interact?
• **Part evolution:** How are your parts changing over time?

**4. Time Patterns**
• **Daily rhythms:** How do your emotions change throughout the day?
• **Weekly patterns:** Are certain days more challenging or joyful?
• **Seasonal changes:** How do your emotions respond to seasons and weather?

**5. Growth Patterns**
• **Progress indicators:** What shows you're growing?
• **Breakthrough moments:** When do you experience significant shifts?
• **Plateaus:** When do you feel stuck, and how do you move through it?

**Interpreting Your Patterns:**

**Look for:**
• Recurring themes that might indicate areas for growth
• Positive patterns that show your strengths
• Triggers that you can prepare for or avoid
• Progress that you can celebrate

**Remember:** Patterns aren't fixed - they're dynamic and can change as you grow.`,
    icon: '🔍'
  },
  privacySafety: {
    title: 'Privacy & Safety',
    content: `**Your Data Stays Private**

Your privacy and safety are our top priorities. Here's how we protect your information:

**Data Storage:**
• All your data is stored locally on your device
• We don't collect or transmit your personal information
• Your check-ins, body maps, and parts work remain private
• No one else can access your data without your permission

**What We Store Locally:**
• Your mood check-ins and reflections
• Body mapping data
• Parts work information
• App preferences and settings
• Help system progress

**What We Don't Collect:**
• Personal identifying information
• Location data
• Contact information
• Photos or audio recordings (unless you choose to save them)
• Any data that could identify you

**Your Control:**
• You can delete your data at any time
• You can export your data if you want to keep a backup
• You control what information you share
• You can use the app completely offline

**Safety Features:**
• No social features that could expose your data
• No cloud storage of sensitive information
• No tracking or analytics of your personal content
• Secure local storage on your device

**If You Need Support:**
• You can contact us for technical support
• We can help with app functionality
• We won't ask for access to your personal data
• Your privacy remains protected

**Remember:** This is your safe space for emotional exploration and growth.`,
    icon: '🔒'
  }
};

// Contextual help cards
export const CONTEXTUAL_HELP_CARDS = {
  noCheckins: {
    title: 'Feeling Stuck?',
    content: `It's completely normal to feel stuck sometimes. Here are some gentle ways to get started:

**Try a Quick Check-in:**
• Just select your mood - no reflection needed
• Even a simple "I'm feeling tired" is valuable
• Every check-in builds your awareness

**Start Small:**
• One mood check-in today
• Notice one body sensation
• Meet one part of yourself

**Be Kind to Yourself:**
• There's no "right" way to do this
• Every step counts, no matter how small
• You're doing better than you think

**Remember:** Growth isn't linear. It's okay to take breaks and start again.`,
    action: 'Try a quick check-in',
    icon: '🤗'
  },
  overwhelmed: {
    title: 'Feeling Overwhelmed?',
    content: `When everything feels like too much, it's okay to simplify:

**Choose One Thing:**
• Just track your mood today
• Skip the reflection if it feels like too much
• Focus on one small area of your body

**Take Breaks:**
• Step away from the app if needed
• Come back when you feel ready
• There's no rush or pressure

**Ask for Help:**
• Talk to someone you trust
• Consider professional support
• Remember you don't have to do this alone

**Be Gentle:**
• Your feelings are valid
• It's okay to not be okay
• You're doing the best you can`,
    action: 'Take a gentle step',
    icon: '🕊️'
  }
};

// Feature unlock explanations
export const FEATURE_UNLOCK_EXPLANATIONS = {
  bodyMapping: {
    title: 'Body Mapping Unlocked!',
    content: `You've been tracking your moods regularly - now you're ready to explore the wisdom your body holds.

**Why Now?**
Your consistent mood tracking has built a foundation of emotional awareness. Now you can deepen that awareness by connecting with your body.

**What You'll Discover:**
• Where emotions live in your body
• How your body responds to different feelings
• Patterns in your physical-emotional connection

**How to Use:**
After selecting your mood, tap on areas of your body where you feel sensations. Notice what you discover!`,
    icon: '🧘'
  },
  partsWork: {
    title: 'Parts Work Unlocked!',
    content: `You've developed body awareness - now you're ready to meet the different parts of yourself.

**Why Now?**
Your body mapping has helped you understand your physical-emotional connection. Now you can explore the internal aspects that shape your experiences.

**What You'll Discover:**
• The different parts that make you whole
• How parts interact and influence each other
• Ways to create harmony within yourself

**How to Use:**
After your mood and body check-in, explore which parts of yourself are present. Meet them with curiosity and compassion.`,
    icon: '🌟'
  },
  insights: {
    title: 'Insights Unlocked!',
    content: `You've been working with your parts - now you're ready to see the patterns and insights that emerge.

**Why Now?**
Your parts work has given you a rich understanding of your inner world. Now you can see how all these pieces fit together.

**What You'll Discover:**
• Patterns in your emotional landscape
• Growth and progress over time
• Breakthrough moments and shifts
• Personalized guidance for your journey

**How to Use:**
Visit the Insights screen to explore your patterns, evolution stories, and growth narratives.`,
    icon: '🔍'
  }
};

// Help system management functions
export class HelpSystem {
  // Tooltip management
  static async hasSeenTooltip(tooltipId: string): Promise<boolean> {
    try {
      const shownTooltips = await AsyncStorage.getItem(HELP_KEYS.TOOLTIPS_SHOWN);
      const tooltips = shownTooltips ? JSON.parse(shownTooltips) : [];
      return tooltips.includes(tooltipId);
    } catch (error) {
      console.error('Error checking tooltip status:', error);
      return false;
    }
  }

  static async markTooltipShown(tooltipId: string): Promise<void> {
    try {
      const shownTooltips = await AsyncStorage.getItem(HELP_KEYS.TOOLTIPS_SHOWN);
      const tooltips = shownTooltips ? JSON.parse(shownTooltips) : [];
      if (!tooltips.includes(tooltipId)) {
        tooltips.push(tooltipId);
        await AsyncStorage.setItem(HELP_KEYS.TOOLTIPS_SHOWN, JSON.stringify(tooltips));
      }
    } catch (error) {
      console.error('Error marking tooltip shown:', error);
    }
  }

  // Guided journey management
  static async getGuidedJourneyProgress(): Promise<number> {
    try {
      const progress = await AsyncStorage.getItem(HELP_KEYS.GUIDED_JOURNEY_PROGRESS);
      return progress ? parseInt(progress) : 0;
    } catch (error) {
      console.error('Error getting guided journey progress:', error);
      return 0;
    }
  }

  static async setGuidedJourneyProgress(day: number): Promise<void> {
    try {
      await AsyncStorage.setItem(HELP_KEYS.GUIDED_JOURNEY_PROGRESS, day.toString());
    } catch (error) {
      }
  }

  static async shouldShowGuidedJourney(): Promise<boolean> {
    try {
      const progress = await this.getGuidedJourneyProgress();
      const hasCompletedJourney = await AsyncStorage.getItem('guided_journey_completed');
      return progress < 7 && !hasCompletedJourney;
    } catch (error) {
      console.error('Error checking guided journey status:', error);
      return false;
    }
  }

  // Feature unlock management
  static async getUnlockedFeatures(): Promise<string[]> {
    try {
      const features = await AsyncStorage.getItem(HELP_KEYS.FEATURE_UNLOCKS);
      return features ? JSON.parse(features) : [];
    } catch (error) {
      console.error('Error getting unlocked features:', error);
      return [];
    }
  }

  static async unlockFeature(featureId: string): Promise<void> {
    try {
      const features = await this.getUnlockedFeatures();
      if (!features.includes(featureId)) {
        features.push(featureId);
        await AsyncStorage.setItem(HELP_KEYS.FEATURE_UNLOCKS, JSON.stringify(features));
      }
    } catch (error) {
      console.error('Error unlocking feature:', error);
    }
  }

  static async shouldShowFeatureUnlock(featureId: string): Promise<boolean> {
    try {
      const unlockedFeatures = await this.getUnlockedFeatures();
      const hasSeenUnlock = await AsyncStorage.getItem(`feature_unlock_${featureId}_shown`);
      return unlockedFeatures.includes(featureId) && !hasSeenUnlock;
    } catch (error) {
      return false;
    }
  }

  static async markFeatureUnlockShown(featureId: string): Promise<void> {
    try {
      await AsyncStorage.setItem(`feature_unlock_${featureId}_shown`, 'true');
    } catch (error) {
      console.error('Error marking feature unlock shown:', error);
    }
  }

  // Contextual help management
  static async shouldShowContextualHelp(): Promise<string | null> {
    try {
      const lastCheckin = await AsyncStorage.getItem(HELP_KEYS.LAST_CHECKIN);
      const helpCardsShown = await AsyncStorage.getItem(HELP_KEYS.HELP_CARDS_SHOWN);
      const shownCards = helpCardsShown ? JSON.parse(helpCardsShown) : [];

      if (!lastCheckin) {
        return null; // First time user, let them explore
      }

      const lastCheckinDate = new Date(lastCheckin);
      const daysSinceCheckin = Math.floor((Date.now() - lastCheckinDate.getTime()) / (1000 * 60 * 60 * 24));

      if (daysSinceCheckin >= 3 && !shownCards.includes('noCheckins')) {
        return 'noCheckins';
      }

      return null;
    } catch (error) {
      console.error('Error checking contextual help:', error);
      return null;
    }
  }

  static async markContextualHelpShown(helpType: string): Promise<void> {
    try {
      const helpCardsShown = await AsyncStorage.getItem(HELP_KEYS.HELP_CARDS_SHOWN);
      const shownCards = helpCardsShown ? JSON.parse(helpCardsShown) : [];
      if (!shownCards.includes(helpType)) {
        shownCards.push(helpType);
        await AsyncStorage.setItem(HELP_KEYS.HELP_CARDS_SHOWN, JSON.stringify(shownCards));
      }
    } catch (error) {
      console.error('Error marking contextual help shown:', error);
    }
  }

  static async getContextualHelpContent(helpType: string): Promise<{
    title: string;
    content: string;
    action: string;
    icon: string;
  } | null> {
    const helpContent = {
      noCheckins: {
        title: 'Feeling Stuck?',
        content: 'It\'s completely normal to have days when checking in feels difficult. Remember, even a simple "I\'m not sure how I feel" is a valid check-in. Your journey is unique, and there\'s no rush.',
        action: 'Try a gentle check-in',
        icon: '🌱'
      },
      intense_emotions: {
        title: 'When Emotions Feel Intense',
        content: 'You\'ve been experiencing some intense emotions lately. Remember that all emotions are temporary visitors, and it\'s okay to feel overwhelmed. Consider using Rest Mode if you need a gentler space.',
        action: 'Explore Rest Mode',
        icon: '🛡️'
      },
      first_week: {
        title: 'Your First Week',
        content: 'Welcome to your journey! The first week is about getting comfortable with checking in. There\'s no pressure to do everything perfectly - just explore what feels right for you.',
        action: 'Start your journey',
        icon: '🌟'
      }
    };

    return helpContent[helpType as keyof typeof helpContent] || null;
  }

  static async updateLastCheckin(): Promise<void> {
    try {
      await AsyncStorage.setItem(HELP_KEYS.LAST_CHECKIN, new Date().toISOString());
    } catch (error) {
      }
  }

  // Check if user should see guided journey
  static async checkFirstTimeUser(): Promise<boolean> {
    try {
      const hasUsedApp = await AsyncStorage.getItem('has_used_app');
      return !hasUsedApp;
    } catch (error) {
      console.error('Error checking first time user:', error);
      return false;
    }
  }

  static async markAppUsed(): Promise<void> {
    try {
      await AsyncStorage.setItem('has_used_app', 'true');
    } catch (error) {
      console.error('Error marking app used:', error);
    }
  }
} 