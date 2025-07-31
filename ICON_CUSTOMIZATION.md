# OWNLY App Icon Customization

## Overview
This document explains how to customize the OWNLY app icon for both Android and iOS platforms.

## Current Status
✅ App name updated to "OWNLY" in all user-facing areas
✅ Basic placeholder icons generated for both platforms
✅ Icon generation scripts created

## Custom Icon Design
The current icon design features:
- **Theme**: Leaf design representing growth and mindfulness
- **Colors**: Green gradient (#4CAF50 to #2E7D32) with light green background
- **Symbolism**: Main leaf with vein, center dot for mindfulness, accent leaves

## How to Customize the Icon

### Option 1: Use the HTML Generator (Recommended)
1. Open `create-ownly-icon.html` in your web browser
2. The icon will automatically download as `ownly-icon-1024.png`
3. Run the update script: `./update-icons.sh`

### Option 2: Create Your Own Icon
1. Create a 1024x1024 PNG icon named `ownly-icon-1024.png`
2. Place it in the project root directory
3. Run the update script: `./update-icons.sh`

### Option 3: Manual Generation
If you prefer to generate icons manually:

#### Android Icons
```bash
# Generate different sizes
sips -z 48 48 your-icon.png --out android/app/src/main/res/mipmap-mdpi/ic_launcher.png
sips -z 72 72 your-icon.png --out android/app/src/main/res/mipmap-hdpi/ic_launcher.png
sips -z 96 96 your-icon.png --out android/app/src/main/res/mipmap-xhdpi/ic_launcher.png
sips -z 144 144 your-icon.png --out android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png
sips -z 192 192 your-icon.png --out android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png

# Copy round versions
cp android/app/src/main/res/mipmap-*/ic_launcher.png android/app/src/main/res/mipmap-*/ic_launcher_round.png
```

#### iOS Icons
```bash
# Generate different sizes
sips -z 40 40 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-20@2x.png
sips -z 60 60 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-20@3x.png
sips -z 58 58 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-29@2x.png
sips -z 87 87 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-29@3x.png
sips -z 80 80 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-40@2x.png
sips -z 120 120 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-40@3x.png
sips -z 120 120 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-60@2x.png
sips -z 180 180 your-icon.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-60@3x.png
cp your-icon.png ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-1024.png
```

## After Updating Icons

### Clean and Rebuild
```bash
# Android
cd android && ./gradlew clean && cd ..

# iOS
cd ios && xcodebuild clean && cd ..
```

### Test the Changes
1. Run the app on both platforms
2. Check that the app name shows as "OWNLY" on the home screen
3. Verify the custom icon appears correctly

## Icon Requirements

### Android
- **Format**: PNG
- **Sizes**: 48x48, 72x72, 96x96, 144x144, 192x192
- **Location**: `android/app/src/main/res/mipmap-*/`
- **Files**: `ic_launcher.png` and `ic_launcher_round.png`

### iOS
- **Format**: PNG
- **Sizes**: 40x40, 60x60, 58x58, 87x87, 80x80, 120x120, 180x180, 1024x1024
- **Location**: `ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/`
- **Configuration**: `Contents.json` (already updated)

## Troubleshooting

### Icon Not Updating
1. Clean the project: `cd android && ./gradlew clean && cd ..`
2. Delete app from device/simulator
3. Reinstall the app

### App Name Not Changing
1. Verify `android/app/src/main/res/values/strings.xml` contains `<string name="app_name">OWNLY</string>`
2. Verify `ios/MirrorEngine/Info.plist` contains `<string>OWNLY</string>` for `CFBundleDisplayName`
3. Clean and rebuild the project

### Build Errors
1. Check that all icon files exist in the correct locations
2. Verify file permissions
3. Check that icon files are valid PNG images

## Design Guidelines
- Use simple, recognizable shapes
- Ensure good contrast for visibility
- Test at small sizes (48x48)
- Avoid text in the icon
- Use consistent branding colors
- Consider the app's purpose (mindfulness, growth, reflection) 