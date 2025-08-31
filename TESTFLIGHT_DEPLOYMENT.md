# TestFlight Deployment Guide

## Prerequisites

1. **Apple Developer Account** with App Store Connect access
2. **Xcode 15+** installed
3. **React Native CLI** and dependencies installed
4. **iOS Simulator** or physical device for testing

## Pre-Deployment Checklist

### ✅ Critical Fixes Applied
- [x] Fixed infinite loop in RootNavigator
- [x] Updated bundle identifier to `com.mirrorengine.app`
- [x] Fixed Metro configuration warnings
- [x] Updated app version to 1.0.0
- [x] Consistent app naming across all files

### 🔧 Build Preparation

1. **Clean and Install Dependencies**
   ```bash
   # Clean previous builds
   npm run clean:ios
   
   # Install/Update CocoaPods
   npm run pod:install
   
   # Clear Metro cache
   npx react-native start --reset-cache
   ```

2. **Verify Bundle Identifier**
   - Open `ios/MirrorEngine.xcodeproj` in Xcode
   - Check that Bundle Identifier is set to `com.mirrorengine.app`
   - Verify Team is selected in Signing & Capabilities

3. **Update Version and Build Numbers**
   - In Xcode: Product → MirrorEngine → General
   - Version: `1.0.0`
   - Build: `1` (increment for each TestFlight build)

## Build Process

### Option 1: Command Line Build
```bash
# Build for iOS device (TestFlight)
npm run build:ios

# Build for simulator (testing)
npm run build:ios-simulator
```

### Option 2: Xcode Build
1. Open `ios/MirrorEngine.xcworkspace` in Xcode
2. Select "Any iOS Device" as target
3. Product → Archive
4. Wait for archive to complete

## TestFlight Upload

### Via Xcode
1. After archiving, click "Distribute App"
2. Select "App Store Connect"
3. Choose "Upload"
4. Select your team and app
5. Upload and wait for processing

### Via App Store Connect
1. Go to [App Store Connect](https://appstoreconnect.apple.com)
2. My Apps → MirrorEngine
3. TestFlight tab
4. Click "+" to add build
5. Upload `.ipa` file

## Testing Checklist

### Core Functionality
- [ ] App launches without crashes
- [ ] Onboarding flow works correctly
- [ ] Navigation between screens
- [ ] Data persistence (AsyncStorage)
- [ ] Audio recording functionality
- [ ] Photo picker functionality
- [ ] All visualizations render properly

### Performance
- [ ] No memory leaks
- [ ] Smooth animations
- [ ] Fast screen transitions
- [ ] No infinite loops in logs

### Device Compatibility
- [ ] iPhone 15 Pro (latest)
- [ ] iPhone 14 (common)
- [ ] iPhone SE (smaller screen)
- [ ] iPad (if supported)

## Common Issues & Solutions

### Build Errors
```bash
# If you get signing errors
# 1. Check team selection in Xcode
# 2. Verify bundle identifier matches
# 3. Clean and rebuild

npm run clean:ios
npm run pod:install
```

### TestFlight Rejection Reasons
- **Missing Privacy Descriptions**: All permissions have descriptions
- **Crash on Launch**: Test thoroughly before upload
- **Incomplete Functionality**: Ensure core features work
- **Performance Issues**: Monitor memory usage

## Post-Upload Steps

1. **Wait for Processing** (5-30 minutes)
2. **Add Test Information** in App Store Connect
3. **Invite Testers** or create public link
4. **Monitor Crash Reports** and feedback
5. **Prepare for App Store submission**

## Version Management

For subsequent TestFlight builds:
1. Increment build number in Xcode
2. Update version if needed
3. Follow same build process
4. TestFlight allows multiple builds per version

## Support

If you encounter issues:
1. Check Xcode console for errors
2. Verify all prerequisites are met
3. Clean and rebuild from scratch
4. Check Apple Developer documentation 