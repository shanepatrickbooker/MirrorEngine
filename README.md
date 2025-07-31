# MirrorEngine

A React Native mood tracking app that helps users log their emotional states, reflect on their feelings, and gain insights about their emotional patterns over time.

## Features

- **Mood Check-ins**: Select from 10 different mood states with visual emoji representation
- **Guided Reflections**: Context-aware prompts based on selected mood
- **Daily Tracking**: View all check-ins from the current day
- **Weekly Summary**: Visual timeline and mood frequency analysis
- **Semantic Theme Detection**: Identifies recurring themes in your reflections (work, family, health, etc.)
- **Personalized Recommendations**: Actionable suggestions based on mood patterns
- **Paradox Detection**: Helps identify when your words don't match your selected emotion
- **Time-based Insights**: Discover patterns in when you feel certain emotions

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- React Native development environment set up
- Xcode (for iOS development)
- Android Studio (for Android development)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Install iOS pods:
```bash
cd ios && pod install
```

### Running the App

**iOS:**
```bash
npm run ios
```

**Android:**
```bash
npm run android
```

**Start Metro Bundler:**
```bash
npm start
```

## Project Structure

```
MirrorEngine/
├── screens/               # Screen components
│   ├── HomeScreen.tsx     # Main check-in screen
│   ├── InsightsScreen.tsx # Data insights and analytics
│   ├── ProgressScreen.tsx # Progress tracking
│   └── SettingsScreen.tsx # App settings
├── utils/                 # Utility functions
│   └── recommendations.ts # Theme detection and recommendations
├── App.tsx                # Main app with navigation setup
└── package.json           # Project dependencies
```

## Key Technologies

- **React Native 0.80.1** - Cross-platform mobile framework
- **TypeScript** - Type-safe development
- **React Navigation** - Bottom tabs and stack navigation
- **AsyncStorage** - Local data persistence
- **Sentiment** - Natural language sentiment analysis
- **React Native Vector Icons** - Ionicons for UI
- **React Native Animatable** - Smooth animations

## Navigation Structure

The app uses a combination of bottom tab navigation and stack navigation:

- **Bottom Tabs**:
  - Home (Check-in)
  - Insights
  - Progress
  - Settings

- **Stack Screens**:
  - Entry Detail
  - Theme Detail
  - Check-in Confirmation

## Data Storage

All mood check-ins are stored locally using AsyncStorage with the following structure:
- Date and time of check-in
- Selected mood
- Optional reflection text
- Free-form thoughts

## Privacy

All data is stored locally on the device. No data is sent to external servers.

## Development

To run in development mode with hot reloading:

1. Start Metro bundler: `npm start`
2. Run on iOS: `npm run ios`
3. Run on Android: `npm run android`

## Troubleshooting

If you encounter issues:

1. Clear watchman: `watchman watch-del-all`
2. Reset Metro cache: `npm start -- --reset-cache`
3. Clean builds:
   - iOS: `cd ios && xcodebuild clean`
   - Android: `cd android && ./gradlew clean`
4. Reinstall node modules: `rm -rf node_modules && npm install`

## License

This project is private and proprietary.