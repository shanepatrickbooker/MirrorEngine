#!/bin/bash

# OWNLY Icon Update Script
# This script generates all required icon sizes from a 1024x1024 icon

echo "OWNLY Icon Update Script"
echo "========================"

# Check if the source icon exists
if [ ! -f "ownly-icon-1024.png" ]; then
    echo "Error: ownly-icon-1024.png not found!"
    echo "Please create a 1024x1024 PNG icon named 'ownly-icon-1024.png'"
    echo "You can use the create-ownly-icon.html file to generate one."
    exit 1
fi

echo "Found ownly-icon-1024.png, generating all icon sizes..."

# Create directories if they don't exist
mkdir -p android/app/src/main/res/mipmap-mdpi
mkdir -p android/app/src/main/res/mipmap-hdpi
mkdir -p android/app/src/main/res/mipmap-xhdpi
mkdir -p android/app/src/main/res/mipmap-xxhdpi
mkdir -p android/app/src/main/res/mipmap-xxxhdpi
mkdir -p ios/MirrorEngine/Images.xcassets/AppIcon.appiconset

echo "Generating Android icons..."

# Generate Android icons
sips -z 48 48 ownly-icon-1024.png --out android/app/src/main/res/mipmap-mdpi/ic_launcher.png
sips -z 72 72 ownly-icon-1024.png --out android/app/src/main/res/mipmap-hdpi/ic_launcher.png
sips -z 96 96 ownly-icon-1024.png --out android/app/src/main/res/mipmap-xhdpi/ic_launcher.png
sips -z 144 144 ownly-icon-1024.png --out android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png
sips -z 192 192 ownly-icon-1024.png --out android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png

# Create round versions for Android
cp android/app/src/main/res/mipmap-mdpi/ic_launcher.png android/app/src/main/res/mipmap-mdpi/ic_launcher_round.png
cp android/app/src/main/res/mipmap-hdpi/ic_launcher.png android/app/src/main/res/mipmap-hdpi/ic_launcher_round.png
cp android/app/src/main/res/mipmap-xhdpi/ic_launcher.png android/app/src/main/res/mipmap-xhdpi/ic_launcher_round.png
cp android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png android/app/src/main/res/mipmap-xxhdpi/ic_launcher_round.png
cp android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_round.png

echo "Generating iOS icons..."

# Generate iOS icons
sips -z 40 40 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-20@2x.png
sips -z 60 60 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-20@3x.png
sips -z 58 58 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-29@2x.png
sips -z 87 87 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-29@3x.png
sips -z 80 80 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-40@2x.png
sips -z 120 120 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-40@3x.png
sips -z 120 120 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-60@2x.png
sips -z 180 180 ownly-icon-1024.png --out ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-60@3x.png
cp ownly-icon-1024.png ios/MirrorEngine/Images.xcassets/AppIcon.appiconset/icon-1024.png

echo "Icons generated successfully!"
echo ""
echo "Next steps:"
echo "1. Clean and rebuild your project:"
echo "   - Android: cd android && ./gradlew clean && cd .."
echo "   - iOS: cd ios && xcodebuild clean && cd .."
echo "2. Run your app to see the new icon"
echo ""
echo "The app will now display 'OWNLY' as the name on the home screen"
echo "with your custom leaf-themed icon!" 