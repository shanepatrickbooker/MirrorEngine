# MirrorEngine

A comprehensive emotional wellness and self-reflection app built with React Native, featuring AI-powered insights, body mapping, voice recording, and parts work integration.

## 🚀 Features

### Core Functionality
- **Daily Check-ins**: Quick and full reflection modes with mood tracking
- **AI-Powered Insights**: Personalized insights and pattern recognition
- **Body Mapping**: Visual body sensation tracking and analysis
- **Voice Recording**: Audio reflection with transcription
- **Parts Work**: Internal Family Systems (IFS) integration
- **Streak Tracking**: Motivation through consistent practice
- **Rest Mode**: Gentle practice without pressure

### Advanced Features
- **Unified Insights System**: Centralized AI insight generation with caching
- **Performance Optimized**: React.memo, lazy loading, and intelligent caching
- **Error Boundaries**: Robust error handling and recovery
- **Feature Flags**: Progressive feature unlocking based on user engagement
- **State Management**: Centralized state with React hooks
- **Navigation**: Modular navigation architecture
- **Testing**: Comprehensive test suite with 43+ tests

### Analytics & Growth
- **Weekly Insights**: Pattern analysis and emotional trends
- **Growth Tracking**: Multi-dimensional emotional development metrics
- **Quarterly Reviews**: Deep reflection and progress assessment
- **Memory Vault**: Starred insights and impact tracking
- **Time River**: Visual emotional journey mapping

## 🏗️ Architecture

### Modular Structure
```
MirrorEngine/
├── components/           # Reusable UI components
├── screens/             # Screen components organized by feature
│   ├── checkin/         # Check-in related screens
│   ├── insights/        # Analytics and insights screens
│   ├── settings/        # Settings and configuration screens
│   └── onboarding/      # Onboarding flow screens
├── navigation/          # Navigation configuration
├── utils/               # Utility functions and services
│   ├── unifiedInsights.ts    # Centralized insight generation
│   ├── stateManager.ts       # Centralized state management
│   ├── insightCache.ts       # Performance caching system
│   ├── performanceOptimizer.ts # Performance utilities
│   └── errorHandler.ts       # Error handling utilities
├── __tests__/           # Comprehensive test suite
└── scripts/             # Build and maintenance scripts
```

### Key Architectural Decisions

#### 1. Unified Insights System
- **Centralized Logic**: All insight generation consolidated in `utils/unifiedInsights.ts`
- **Caching Layer**: Intelligent caching with LRU eviction and TTL
- **Performance Optimized**: Lazy loading and background processing
- **Type Safe**: Full TypeScript support with comprehensive interfaces

#### 2. Performance Optimizations
- **React.memo**: Heavy components optimized with memoization
- **useMemo/useCallback**: Expensive calculations and callbacks optimized
- **Lazy Loading**: Components and insights loaded on-demand
- **Intelligent Caching**: Multi-level caching for insights and data
- **List Optimization**: Virtualized lists with performance enhancements

#### 3. State Management
- **Centralized State**: Single source of truth with `StateManager`
- **React Hooks**: Clean API for component state access
- **Feature Flags**: Progressive feature unlocking system
- **Persistence**: Automatic AsyncStorage synchronization

#### 4. Error Handling
- **Error Boundaries**: Component-level error recovery
- **Global Error Handler**: Centralized error processing
- **User-Friendly Messages**: Contextual error messages
- **Crash Reporting**: Error logging and reporting preparation

## 🧠 Unified Insights System

The unified insights system provides AI-powered analysis across all user data:

### Core Functions
```typescript
// Check-in insights
generateCheckInInsights(checkin: CheckinData): Promise<CheckinInsight>

// Weekly pattern analysis
generateMeaningfulInsights(checkins: CheckinData[]): Promise<WeeklyInsight>

// Personalized recommendations
generateRecommendations(checkins: CheckinData[]): Promise<PersonalizedRecommendation[]>

// Pattern detection
generatePatternInsight(checkins: CheckinData[]): Promise<PatternInsight>
```

### Caching System
- **LRU Cache**: Least Recently Used eviction strategy
- **TTL Support**: Time-based cache expiration
- **Intelligent Invalidation**: Cache invalidation based on data changes
- **Persistent Storage**: Cache survives app restarts

### Performance Features
- **Background Processing**: Non-blocking insight generation
- **Lazy Loading**: Insights generated on-demand
- **Batch Processing**: Efficient handling of large datasets
- **Memory Management**: Automatic cleanup and optimization

## 🚀 Performance Optimizations

### Component Optimization
- **React.memo**: Prevents unnecessary re-renders
- **useMemo**: Memoizes expensive calculations
- **useCallback**: Optimizes callback functions
- **Lazy Components**: On-demand component loading

### List Optimization
- **Virtualized Lists**: Efficient rendering of large datasets
- **Batch Updates**: Optimized list updates
- **Memory Management**: Automatic cleanup of off-screen items
- **Performance Monitoring**: Real-time performance tracking

### Data Optimization
- **Intelligent Caching**: Multi-level caching strategy
- **Background Processing**: Non-blocking data operations
- **Debounced Updates**: Prevents excessive API calls
- **Memory Efficient**: Optimized data structures

## 🧪 Testing

Comprehensive test suite with 43+ tests covering:

### Test Categories
- **Core Functionality**: Data validation, utility functions, error handling
- **AsyncStorage Operations**: Data persistence, integrity, performance
- **Insight Generation**: AI analysis, caching, pattern detection
- **Navigation**: Screen transitions, deep linking, state management
- **Performance**: Large datasets, concurrent operations, memory usage

### Test Coverage
- **Lines**: 70%+ coverage target
- **Functions**: 70%+ coverage target
- **Branches**: 70%+ coverage target
- **Statements**: 70%+ coverage target

### Test Features
- **Mock System**: Comprehensive mocking for external dependencies
- **Performance Testing**: Large dataset and concurrent operation testing
- **Error Simulation**: Robust error handling testing
- **Data Integrity**: Validation of data persistence and consistency

## 📱 Installation

### Prerequisites
- Node.js 18+
- React Native CLI
- iOS Simulator or Android Emulator
- Xcode (for iOS development)
- Android Studio (for Android development)

### Setup
```bash
# Clone the repository
git clone https://github.com/your-username/MirrorEngine.git
cd MirrorEngine

# Install dependencies
npm install

# iOS setup
cd ios && pod install && cd ..

# Start the development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

### Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Configure your environment variables
# Add API keys, configuration, etc.
```

## 🔧 Development

### Code Organization
- **Components**: Reusable UI components with performance optimizations
- **Screens**: Feature-specific screen components
- **Utils**: Business logic and utility functions
- **Navigation**: Modular navigation configuration
- **Tests**: Comprehensive test suite

### Performance Guidelines
- Use React.memo for heavy components
- Implement useMemo for expensive calculations
- Use useCallback for event handlers
- Leverage the caching system for insights
- Monitor performance with built-in tools

### Error Handling
- Wrap components with ErrorBoundary
- Use withErrorHandling for async operations
- Implement proper error recovery
- Provide user-friendly error messages

### Testing
```bash
# Run all tests
npm test

# Run specific test file
npm test -- --testPathPattern="CoreFunctionality"

# Run with coverage
npm test -- --coverage

# Run in watch mode
npm test -- --watch
```

## 📊 Performance Metrics

### Optimization Results
- **Render Time**: < 16ms (60fps target)
- **List Performance**: Smooth scrolling with 1000+ items
- **Memory Usage**: Optimized for mobile devices
- **Cache Hit Rate**: 80%+ for frequently accessed insights
- **App Launch Time**: < 2 seconds

### Monitoring Tools
- **Performance Monitor**: Built-in performance tracking
- **Cache Statistics**: Real-time cache performance metrics
- **Error Tracking**: Comprehensive error logging
- **Memory Profiling**: Memory usage optimization

## 🚀 Deployment

### Production Build
```bash
# iOS production build
cd ios && xcodebuild -workspace MirrorEngine.xcworkspace -scheme MirrorEngine -configuration Release

# Android production build
cd android && ./gradlew assembleRelease
```

### Deployment Checklist
- [ ] Remove all console.log statements
- [ ] Remove TODO comments
- [ ] Update version numbers
- [ ] Test performance optimizations
- [ ] Verify error handling
- [ ] Run full test suite
- [ ] Check bundle size
- [ ] Validate all features

## 🤝 Contributing

### Development Workflow
1. **Feature Branches**: Create feature branches from main
2. **Code Review**: All changes require code review
3. **Testing**: Ensure all tests pass
4. **Performance**: Verify performance optimizations
5. **Documentation**: Update documentation as needed

### Code Standards
- **TypeScript**: Full type safety required
- **Performance**: Optimize for mobile performance
- **Testing**: Maintain high test coverage
- **Error Handling**: Implement robust error recovery
- **Documentation**: Clear code documentation

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React Native community for the excellent framework
- React Navigation for robust navigation solutions
- AsyncStorage for reliable data persistence
- React Native Animatable for smooth animations
- The open-source community for inspiration and tools

---

**MirrorEngine** - Empowering emotional wellness through technology and self-reflection.