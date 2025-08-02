import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Image,
  Alert,
  Modal,
  ScrollView,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { launchCamera, launchImageLibrary, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface PhotoPickerProps {
  photos: string[];
  onPhotosChange: (photos: string[]) => void;
  maxPhotos?: number;
  isRestMode?: boolean;
}

export default function PhotoPicker({
  photos,
  onPhotosChange,
  maxPhotos = 3,
  isRestMode = false
}: PhotoPickerProps) {
  const [showOptions, setShowOptions] = useState(false);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'OWNLY needs access to your camera to take photos for your reflections.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    // iOS handles permissions automatically through Info.plist
    return true;
  };

  const requestGalleryPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          {
            title: 'Gallery Permission',
            message: 'OWNLY needs access to your photo gallery to select photos for your reflections.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    // iOS handles permissions automatically through Info.plist
    return true;
  };

  const handleTakePhoto = async () => {
    setShowOptions(false);
    console.log('Attempting to launch camera...');
    
    // Check if running on simulator
    if (Platform.OS === 'ios' && __DEV__) {
      console.log('Running on iOS simulator - camera may not work');
      Alert.alert(
        'Simulator Notice', 
        'Camera functionality may not work properly in the iOS simulator. Please test on a real device for full camera functionality.',
        [
          { 
            text: 'Continue Anyway', 
            onPress: () => {
              // Continue with camera launch
              launchCameraWithPermission();
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }
    
    await launchCameraWithPermission();
  };

  const launchCameraWithPermission = async () => {
    // Check camera permission first
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
      return;
    }
    
    try {
      const result: ImagePickerResponse = await launchCamera({
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        saveToPhotos: false,
        includeBase64: false,
      });

      console.log('Camera result:', result);

      if (result.assets && result.assets[0] && result.assets[0].uri) {
        const newPhoto = result.assets[0].uri;
        console.log('New photo URI:', newPhoto);
        if (photos.length < maxPhotos) {
          onPhotosChange([...photos, newPhoto]);
        } else {
          Alert.alert('Maximum Photos Reached', `You can only add up to ${maxPhotos} photos.`);
        }
      } else if (result.errorCode) {
        console.error('Camera error:', result.errorCode, result.errorMessage);
        Alert.alert('Camera Error', result.errorMessage || 'Failed to take photo');
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const handleChooseFromGallery = async () => {
    setShowOptions(false);
    console.log('Attempting to launch image library...');
    
    // Check if running on simulator and provide test images
    if (Platform.OS === 'ios' && __DEV__) {
      console.log('Running on iOS simulator - providing test images');
      Alert.alert(
        'Simulator Test Mode', 
        'Since you\'re running in the simulator, would you like to add a test image?',
        [
          { 
            text: 'Add Test Image', 
            onPress: () => {
              // Add a test image for simulator testing
              const testImageUri = 'https://picsum.photos/400/400?random=' + Date.now();
              if (photos.length < maxPhotos) {
                onPhotosChange([...photos, testImageUri]);
              } else {
                Alert.alert('Maximum Photos Reached', `You can only add up to ${maxPhotos} photos.`);
              }
            }
          },
          { 
            text: 'Try Gallery Anyway', 
            onPress: () => {
              launchGalleryWithPermission();
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
      return;
    }
    
    await launchGalleryWithPermission();
  };

  const launchGalleryWithPermission = async () => {
    // Check gallery permission first
    const hasPermission = await requestGalleryPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Gallery permission is required to select photos.');
      return;
    }
    
    try {
      const result: ImagePickerResponse = await launchImageLibrary({
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        selectionLimit: maxPhotos - photos.length,
        includeBase64: false,
      });

      console.log('Gallery result:', result);

      if (result.assets && result.assets.length > 0) {
        const newPhotos = result.assets
          .filter(asset => asset.uri)
          .map(asset => asset.uri!);
        
        console.log('New photo URIs:', newPhotos);
        const totalPhotos = photos.length + newPhotos.length;
        if (totalPhotos <= maxPhotos) {
          onPhotosChange([...photos, ...newPhotos]);
        } else {
          Alert.alert('Maximum Photos Reached', `You can only add up to ${maxPhotos} photos.`);
        }
      } else if (result.errorCode) {
        console.error('Gallery error:', result.errorCode, result.errorMessage);
        Alert.alert('Gallery Error', result.errorMessage || 'Failed to choose photo');
      }
    } catch (error) {
      console.error('Error choosing photo:', error);
      Alert.alert('Error', 'Failed to choose photo. Please try again.');
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    onPhotosChange(newPhotos);
  };

  const openOptions = () => {
    if (photos.length >= maxPhotos) {
      Alert.alert('Maximum Photos Reached', `You can only add up to ${maxPhotos} photos.`);
      return;
    }
    setShowOptions(true);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, isRestMode && styles.labelRestMode]}>
        {photos.length > 0 ? 'Your photos' : 'Add photos to your reflection'}
      </Text>
      
      <View style={styles.photoContainer}>
        {photos.map((photo, index) => (
          <View key={index} style={styles.photoWrapper}>
            <Image source={{ uri: photo }} style={styles.photo} />
            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => removePhoto(index)}
            >
              <Ionicons name="close-circle" size={24} color="#ff4444" />
            </TouchableOpacity>
          </View>
        ))}
        
        {photos.length < maxPhotos && (
          <TouchableOpacity
            style={[styles.addButton, isRestMode && styles.addButtonRestMode]}
            onPress={openOptions}
          >
            <Ionicons 
              name="camera" 
              size={24} 
              color={isRestMode ? '#9b88a5' : '#3399ff'} 
            />
            <Text style={[styles.addButtonText, isRestMode && styles.addButtonTextRestMode]}>
              Add Photo
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Modal
        visible={showOptions}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowOptions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Photo</Text>
            
            <TouchableOpacity
              style={styles.optionButton}
              onPress={handleTakePhoto}
            >
              <Ionicons name="camera" size={24} color="#3399ff" />
              <Text style={styles.optionText}>Take Photo</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.optionButton}
              onPress={handleChooseFromGallery}
            >
              <Ionicons name="images" size={24} color="#3399ff" />
              <Text style={styles.optionText}>Choose from Gallery</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowOptions(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    textAlign: 'center',
  },
  labelRestMode: {
    color: '#9b88a5',
  },
  photoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  photoWrapper: {
    position: 'relative',
  },
  photo: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  addButton: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#f0f7ff',
    borderWidth: 2,
    borderColor: '#3399ff',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonRestMode: {
    backgroundColor: '#f8f5ff',
    borderColor: '#9b88a5',
  },
  addButtonText: {
    fontSize: 10,
    color: '#3399ff',
    marginTop: 4,
    textAlign: 'center',
  },
  addButtonTextRestMode: {
    color: '#9b88a5',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    maxWidth: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  optionText: {
    fontSize: 16,
    marginLeft: 12,
    color: '#333',
  },
  cancelButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  cancelText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
}); 