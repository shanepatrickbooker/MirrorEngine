# MirrorEngine Utility Functions Documentation

This document provides a comprehensive overview of all utility functions in the MirrorEngine app, organized by functionality and purpose.

## 📁 Core Insight & Analysis

### `unifiedInsights.ts` - **Primary Insight Engine**
**Purpose**: Centralized insight generation and analysis system
**Key Functions**:
- `generateCheckInInsights()` - Generate insights from individual check-ins
- `generateMeaningfulInsights()` - Create weekly/monthly insights
- `generateRecommendations()` - Generate personalized recommendations
- `getPersonalizedInsight()` - Get contextual insights based on user data
- `calculateInsightImpact()` - Calculate the impact of insights on user behavior
- `generatePartInsight()` - Generate insights for internal parts work

### `patternAnalysis.ts` - **Pattern Detection & Analysis**
**Purpose**: Consolidated pattern recognition and analysis
**Key Functions**:
- `detectRepeatedPatterns()` - Identify recurring patterns in check-in data
- `extractThemesFromCheckins()` - Extract themes from user reflections
- `calculatePatternRecognition()` - Calculate pattern recognition scores
- `generatePatternInsight()` - Generate insights from detected patterns
- `analyzeEmotionalTrends()` - Analyze emotional trends over time
- `identifyGrowthPatterns()` - Identify growth patterns in time segments

### `emotionalGrowthTracker.ts` - **Growth Metrics & Tracking**
**Purpose**: Track emotional growth and development metrics
**Key Functions**:
- `calculateGrowthMetrics()` - Calculate comprehensive growth metrics
- `getGrowthTrend()` - Determine growth trend direction
- `getPracticeStats()` - Get detailed practice statistics
- `calculateEmotionalHonesty()` - Assess emotional honesty in reflections
- `calculateVocabularyProgression()` - Track emotional vocabulary development

## 📅 Date & Time Management

### `dateHelpers.ts` - **Date Utility Functions**
**Purpose**: Consolidated date handling and formatting utilities
**Key Functions**:
- `isSameDay()` - Check if two dates represent the same day
- `isConsecutiveDay()` - Check if dates are consecutive
- `getDaysAgo()` - Get date from specified days ago
- `getStartOfWeek()` / `getStartOfLastWeek()` - Get week boundaries
- `formatDate()` - Format dates for display (short/long/relative)
- `getPeriodLabel()` - Get time period labels (morning/afternoon/evening/night)
- `getQuarter()` / `getStartOfQuarter()` / `getEndOfQuarter()` - Quarter calculations

### `streakManager.ts` - **Streak Tracking**
**Purpose**: Manage and track user check-in streaks
**Key Functions**:
- `updateStreak()` - Update streak after check-in
- `getStreakData()` - Get current streak information
- `checkStreakStatus()` - Check if streak is active
- `getMilestoneMessage()` - Get milestone celebration messages

## 🎯 Feature Management & State

### `stateManager.ts` - **Central State Management**
**Purpose**: Centralized app state management with feature flags
**Key Functions**:
- `initialize()` - Initialize state manager
- `updateUserProfile()` / `updateCurrentCheckin()` - State updates
- `checkFeatureAvailability()` - Check if features are unlocked
- `unlockFeature()` - Unlock features when requirements met
- `updateFeatureProgress()` - Update feature unlock progress
- React hooks: `useAppState()`, `useFeatureFlags()`, `useUserProfile()`

### `featureUnlocks.ts` - **Feature Unlock System**
**Purpose**: Progressive feature unlocking based on user engagement
**Key Functions**:
- `getUnlockProgress()` - Get progress toward feature unlocks
- `checkFeatureUnlocks()` - Check which features should be unlocked
- `PROGRESSIVE_FEATURES` - Feature requirements configuration

### `settingsManager.ts` - **App Settings Management**
**Purpose**: Manage user preferences and app settings
**Key Functions**:
- `getSettings()` - Get current settings
- `updateSettings()` - Update settings
- `resetSettings()` - Reset to defaults

## 🧠 Parts Work & Internal Systems

### `partsManager.ts` - **Internal Parts Management**
**Purpose**: Manage internal family systems and parts work
**Key Functions**:
- `getUserParts()` - Get user's internal parts
- `addCustomPart()` - Add custom internal part
- `shouldShowPartsFeature()` - Check if parts feature should be shown
- `initializeParts()` - Initialize parts system

### `partsWorkAnalysis.ts` - **Parts Work Analysis**
**Purpose**: Analyze patterns in parts work and internal dynamics
**Key Functions**:
- `generatePartsWorkInsights()` - Generate insights from parts work
- `analyzePartInteractions()` - Analyze how parts interact
- `trackPartDevelopment()` - Track development of individual parts

## 🗺️ Body Mapping & Physical Awareness

### `bodyMapManager.ts` - **Body Map Data Management**
**Purpose**: Manage body mapping data and storage
**Key Functions**:
- `saveBodyMap()` - Save body map data
- `getBodyMaps()` - Retrieve body map data
- `getBodyMapStats()` - Get body mapping statistics
- `getBodyMapByEntryId()` - Get body map for specific entry

### `bodyMapAnalysis.ts` - **Body Map Analysis**
**Purpose**: Analyze body mapping patterns and insights
**Key Functions**:
- `generateBodyMapInsights()` - Generate insights from body maps
- `analyzeSensationPatterns()` - Analyze physical sensation patterns
- `correlateEmotionsWithBody()` - Correlate emotions with body areas

## 🎵 Audio & Sound Management

### `audioManager.ts` - **Audio Recording & Playback**
**Purpose**: Manage voice recording and audio playback
**Key Functions**:
- `startRecording()` / `stopRecording()` - Voice recording controls
- `playRecording()` / `pauseRecording()` - Audio playback controls
- `saveRecording()` - Save audio recordings
- `getRecordings()` - Retrieve saved recordings

### `soundManager.ts` - **Sound Effects & Feedback**
**Purpose**: Manage sound effects and audio feedback
**Key Functions**:
- `playInteractionSound()` - Play interaction sound effects
- `playNotificationSound()` - Play notification sounds
- `setSoundEnabled()` - Enable/disable sound effects

## 🎨 UI & Experience

### `helpSystem.ts` - **Help System Management**
**Purpose**: Manage contextual help and guidance
**Key Functions**:
- `HelpSystem` - Main help system class
- `getHelpContent()` - Get contextual help content
- `showHelp()` - Display help content
- `GUIDED_JOURNEY_CONTENT` - Guided journey content

### `helpContent.ts` - **Help Content Management**
**Purpose**: Manage help content and guidance text
**Key Functions**:
- `getHelpContent()` - Get help content for specific features
- `getContextualHelp()` - Get context-aware help
- `updateHelpContent()` - Update help content

### `discoveryHints.ts` - **Discovery & Onboarding Hints**
**Purpose**: Manage discovery hints and progressive disclosure
**Key Functions**:
- `shouldShowHint()` - Check if hint should be shown
- `markHintShown()` - Mark hint as shown
- `DISCOVERY_HINTS` - Discovery hints configuration

## 📊 Data Export & Sharing

### `dataExport.ts` - **Data Export & Sharing**
**Purpose**: Export and share user data
**Key Functions**:
- `exportWithShare()` - Export data with sharing
- `generateExportData()` - Generate export data
- `formatExportData()` - Format data for export

### `therapeuticExport.ts` - **Therapeutic Data Export**
**Purpose**: Generate therapeutic summaries and reports
**Key Functions**:
- `generateTherapistSummary()` - Generate therapist summary
- `formatTherapistSummary()` - Format summary for sharing
- `identifyPatternArcs()` - Identify emotional pattern arcs
- `generateTherapeuticInsights()` - Generate therapeutic insights

## 🔄 Onboarding & Integration

### `onboardingManager.ts` - **Onboarding Flow Management**
**Purpose**: Manage user onboarding experience
**Key Functions**:
- `getOnboardingState()` - Get onboarding state
- `updateOnboardingState()` - Update onboarding progress
- `calculateOnboardingDay()` - Calculate current onboarding day
- `checkOnboardingTriggers()` - Check for onboarding triggers
- `detectRepeatedPatterns()` - Detect patterns for onboarding

### `onboardingIntegration.ts` - **Onboarding Integration**
**Purpose**: Integrate onboarding with main app features
**Key Functions**:
- `shouldShowHelpButtons()` - Check if help buttons should show
- `getOnboardingCompletionDate()` - Get onboarding completion date
- `integrateOnboardingFeatures()` - Integrate onboarding features

## 📈 Analytics & Insights

### `timeRiverCalculator.ts` - **Time River Analytics**
**Purpose**: Calculate time river data and emotional journey metrics
**Key Functions**:
- `calculateTimeRiverData()` - Calculate time river data
- `createTimeSegments()` - Create time segments
- `identifyGrowthPatterns()` - Identify growth patterns
- `generateRiverInsights()` - Generate river insights

### `quarterlyReviewManager.ts` - **Quarterly Review Management**
**Purpose**: Manage quarterly review process and data
**Key Functions**:
- `generateQuarterlyReview()` - Generate quarterly review
- `getQuarterlyData()` - Get quarterly data
- `saveQuarterlyReview()` - Save quarterly review

### `insightMemoryVault.ts` - **Insight Memory Management**
**Purpose**: Manage starred insights and memory vault
**Key Functions**:
- `saveStarredInsight()` - Save insight to memory vault
- `getStarredInsights()` - Get starred insights
- `updateStarredInsight()` - Update starred insight
- `getInsightsByDateRange()` - Get insights by date range

## 🎭 Mood & Emotional Guidance

### `moodGuidance.ts` - **Mood Guidance System**
**Purpose**: Provide mood-specific guidance and support
**Key Functions**:
- `generateMoodGuidance()` - Generate mood-specific guidance
- `getMoodProgression()` - Get mood progression suggestions
- `MoodGuidance` - Mood guidance interface

## 🔧 Utility Functions

### `therapeuticHelpContent.ts` - **Therapeutic Help Content**
**Purpose**: Provide therapeutic guidance and content
**Note**: Currently not actively used in the app

---

## 📋 Usage Guidelines

### Import Patterns
- **Core insights**: Import from `unifiedInsights.ts`
- **Date functions**: Import from `dateHelpers.ts`
- **Pattern analysis**: Import from `patternAnalysis.ts`
- **State management**: Use `stateManager.ts` hooks
- **Feature flags**: Use `stateManager.ts` feature functions

### Best Practices
1. **Consolidation**: Use consolidated utilities (dateHelpers, patternAnalysis) instead of scattered functions
2. **State Management**: Use stateManager hooks for reactive state updates
3. **Feature Flags**: Check feature availability before using advanced features
4. **Error Handling**: All async functions include proper error handling
5. **TypeScript**: All functions are fully typed for better development experience

### Migration Notes
- Old insight files (`insightEngine.ts`, `meaningfulInsights.ts`, `recommendations.ts`) have been consolidated into `unifiedInsights.ts`
- Date utilities have been consolidated into `dateHelpers.ts`
- Pattern detection functions have been consolidated into `patternAnalysis.ts`
- State management has been centralized in `stateManager.ts`

This utility system provides a comprehensive foundation for the MirrorEngine app's functionality while maintaining clean separation of concerns and easy maintainability. 