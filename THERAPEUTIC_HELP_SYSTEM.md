# OWNLY Therapeutic Help System

## Overview
OWNLY features a comprehensive, gentle therapeutic help system designed to guide users without overwhelming them. The system is built on principles of self-compassion, progressive discovery, and therapeutic best practices.

## Core Components

### 1. Progressive Discovery Tooltips
**Component:** `components/ProgressiveTooltip.tsx`

**Purpose:** Shows gentle tooltips for first-time feature usage with dismissible functionality and re-accessible help.

**Features:**
- Automatic display for first-time users
- Dismissible but re-accessible
- "Learn More" option for deeper explanations
- Position-aware (top, bottom, left, right)
- Rest Mode compatible

**Usage:**
```tsx
<ProgressiveTooltip
  tooltipId={TOOLTIP_IDS.MOOD_SELECTION}
  title="Understanding Your Moods"
  content="Tap here to explore how you're feeling right now. Every emotion has wisdom to share with you."
  position="bottom"
  onComplete={() => console.log('Tooltip completed')}
/>
```

### 2. Guided First Week Journey
**Component:** `screens/GuidedJourneyScreen.tsx`

**Purpose:** Provides a gentle 7-day introduction to OWNLY's core concepts and features.

**Daily Topics:**
- **Day 1:** Understanding Your Moods - explains mood tracking
- **Day 2:** Your Body's Wisdom - introduces body mapping
- **Day 3:** Meeting Your Parts - explains parts work
- **Day 4:** Finding Patterns - shows insights
- **Day 5:** Growing Your Garden - visualizations
- **Day 6:** Your Voice Matters - audio/photo features
- **Day 7:** Celebrating Progress - review journey

**Features:**
- Progress tracking with AsyncStorage
- Skip option for experienced users
- Navigation between days
- Gentle, supportive language throughout

### 3. Therapeutic Guide Section
**Component:** `screens/TherapeuticGuideScreen.tsx`

**Purpose:** Provides in-depth, therapeutic explanations of OWNLY's concepts and features.

**Sections:**
- **Why Track Moods?** - The science and benefits of emotional awareness
- **Body-Mind Connection** - Explains body mapping and somatic awareness
- **Parts Work Basics** - Introduction to IFS therapy concepts
- **Reading Your Patterns** - How to interpret insights and patterns
- **Privacy & Safety** - Your data stays private and secure

**Features:**
- Modal-based detailed explanations
- Gentle reminders and tips
- Related topics navigation
- Therapeutic language and approach

### 4. Contextual Help Cards
**Component:** `components/ContextualHelpCard.tsx`

**Purpose:** Provides gentle reminders and support when users seem stuck or overwhelmed.

**Triggers:**
- No check-ins for 3+ days
- Intense emotions detected
- First-time user guidance

**Content Types:**
- **Stuck Reminder:** "Feeling stuck? Try a gentle check-in"
- **Intense Emotions:** "When emotions feel intense" with Rest Mode suggestions
- **First Week:** Welcome guidance for new users

### 5. Feature Unlock Explanations
**Component:** Enhanced `utils/featureUnlocks.ts`

**Purpose:** Explains why features become available and how they build on user progress.

**Features:**
- Pattern View (2+ entries, 20+ reflection depth)
- Connection Insights (5+ entries, 3+ consistent days, 30+ growth score)
- Advanced Analysis (10+ entries, 40+ growth score, 30+ reflection depth)

**Explanations Include:**
- Why the feature is available now
- How it builds on what they've learned
- Gentle introduction to new concepts
- Tips for using the feature

### 6. Instant Help Buttons
**Component:** `components/InstantHelpButton.tsx`

**Purpose:** Small (?) buttons that provide instant help access on any screen.

**Features:**
- Positionable (top-right, top-left, bottom-right, bottom-left)
- Rest Mode compatible
- Modal-based help content
- Gentle, supportive explanations

**Usage:**
```tsx
<InstantHelpButton
  helpContent={{
    title: "Understanding Your Moods",
    content: "Your emotions are like weather patterns...",
    tips: ["Start with just 2-3 check-ins per week", "Be kind to yourself"]
  }}
  position="top-right"
  size={28}
/>
```

## Help System Utilities

### 1. Help System Manager
**File:** `utils/helpSystem.ts`

**Purpose:** Centralized management of all help system functionality.

**Key Functions:**
- `hasSeenTooltip(tooltipId)` - Check if user has seen a tooltip
- `markTooltipShown(tooltipId)` - Mark tooltip as shown
- `getGuidedJourneyProgress()` - Get journey progress
- `shouldShowContextualHelp()` - Check if contextual help should show
- `getContextualHelpContent(helpType)` - Get contextual help content

### 2. Therapeutic Help Content
**File:** `utils/therapeuticHelpContent.ts`

**Purpose:** Comprehensive, gentle explanations for all OWNLY features.

**Content Categories:**
- Core Features (mood tracking, body mapping, parts work)
- Expression Features (voice recording, photo upload)
- Reflection Features (insights, memory vault, growth garden)
- Support Features (rest mode, privacy, quarterly reviews)

**Features:**
- Gentle, supportive language
- Therapeutic best practices
- Practical tips and reminders
- Related feature connections

### 3. Feature Unlocks
**File:** `utils/featureUnlocks.ts` (Enhanced)

**Purpose:** Progressive feature unlocking with gentle explanations.

**Enhancements:**
- Added `unlockExplanation` to each feature
- Gentle explanations of why features unlock
- Tips for using new features
- Celebration of user progress

## Integration Points

### Settings Screen
**Location:** `screens/SettingsScreen.tsx`

**Added Section:** "Understanding OWNLY"
- Therapeutic Guide navigation
- Guided Journey navigation
- Accessible from main settings

### Navigation
**Routes Added:**
- `TherapeuticGuide` - Therapeutic guide screen
- `GuidedJourney` - Guided journey screen (already existed)

### Help Content Integration
**Usage Throughout App:**
- Progressive tooltips on feature first use
- Instant help buttons on key screens
- Contextual help cards when needed
- Feature unlock explanations

## Design Principles

### 1. Gentle Guidance
- No pressure or judgment
- Supportive, compassionate language
- Focus on understanding, not changing
- Celebration of all forms of progress

### 2. Progressive Discovery
- Features unlock based on user readiness
- Explanations build on previous learning
- No overwhelming information dumps
- Respect for individual pace

### 3. Therapeutic Best Practices
- Based on IFS therapy principles
- Emphasis on self-compassion
- Validation of all emotions
- Focus on awareness over change

### 4. Privacy and Safety
- Complete user control over data
- No pressure to share
- Rest Mode for difficult times
- Secure, local data storage

## Implementation Guidelines

### Adding Help to New Features
1. **Create tooltip content** in `utils/helpSystem.ts` (PROGRESSIVE_TOOLTIPS)
2. **Add therapeutic explanation** in `utils/therapeuticHelpContent.ts`
3. **Include progressive tooltip** in feature component
4. **Add instant help button** if appropriate
5. **Update feature unlocks** if feature should be progressive

### Language Guidelines
- Use "you" and "your" (personal, direct)
- Avoid "should" or "must" (no pressure)
- Include gentle reminders and tips
- Celebrate progress and effort
- Validate all emotions and experiences

### Accessibility
- All help content is screen reader accessible
- High contrast for visibility
- Clear, simple language
- Multiple ways to access help

## Testing Considerations

### Tooltip Testing
- Verify first-time user experience
- Check dismiss and re-access functionality
- Test position variations
- Ensure Rest Mode compatibility

### Contextual Help Testing
- Test trigger conditions (no check-ins, intense emotions)
- Verify appropriate timing
- Check content relevance
- Test dismiss functionality

### Feature Unlock Testing
- Verify unlock criteria
- Test explanation display
- Check progress tracking
- Ensure celebration of progress

## Future Enhancements

### Potential Additions
- **Personalized Help:** Content based on user patterns
- **Video Tutorials:** Gentle, therapeutic video guides
- **Community Support:** Peer support features
- **Therapist Integration:** Professional guidance options
- **Multilingual Support:** Therapeutic content in multiple languages

### Analytics Considerations
- Track help usage (not content)
- Monitor feature unlock rates
- Identify areas needing more help
- Measure user engagement with help system

## Conclusion

The OWNLY therapeutic help system provides comprehensive, gentle guidance that respects each user's unique journey. By combining progressive discovery, contextual support, and therapeutic best practices, the system creates a safe, supportive environment for emotional growth and self-understanding.

The system is designed to be:
- **Gentle:** No pressure or judgment
- **Progressive:** Builds on user readiness
- **Therapeutic:** Based on evidence-based practices
- **Accessible:** Available when and how users need it
- **Private:** Respects user boundaries and preferences

This creates a truly therapeutic digital companion that supports users in their journey of self-discovery and emotional growth. 