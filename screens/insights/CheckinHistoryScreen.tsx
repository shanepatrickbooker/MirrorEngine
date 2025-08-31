import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';
import MoodLeaf from '../../components/MoodLeaf';
import { OptimizedFlatList, createOptimizedListItem } from '../../utils/performanceOptimizer.tsx';
import ErrorBoundary from '../../components/ErrorBoundary';

const CHECKINS_KEY = 'checkins';
const ITEMS_PER_PAGE = 30;
const CACHE_DAYS = 90;

interface CheckinData {
  id: string;
  date: string;
  mood: string;
  reflection?: string;
  thoughts?: string;
  hour: number;
  minute: number;
  entryType?: 'text' | 'voice' | 'photo';
  bodyMap?: any;
  partId?: string;
  restMode?: boolean;
}

interface PaginationState {
  loading: boolean;
  refreshing: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  currentPage: number;
  totalItems: number;
}

const CheckinHistoryScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [checkins, setCheckins] = useState<CheckinData[]>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    loading: true,
    refreshing: false,
    loadingMore: false,
    hasMore: true,
    currentPage: 0,
    totalItems: 0
  });
  
  // Cache for storing check-ins by date
  const [checkinCache] = useState(new Map<string, CheckinData[]>());
  
  // Memoized sorted check-ins
  const sortedCheckins = useMemo(() => {
    return [...checkins].sort((a, b) => 
      new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [checkins]);

  // Load initial data
  useFocusEffect(
    useCallback(() => {
      loadInitialData();
    }, [])
  );

  const loadInitialData = async () => {
    setPagination(prev => ({ ...prev, loading: true }));
    
    try {
      const allCheckins = await getAllCheckins();
      setPagination(prev => ({ 
        ...prev, 
        totalItems: allCheckins.length,
        loading: false 
      }));
      
      // Load first page
      await loadPage(0, allCheckins);
    } catch (error) {
      Alert.alert('Error', 'Failed to load check-in history');
      setPagination(prev => ({ ...prev, loading: false }));
    }
  };

  const getAllCheckins = async (): Promise<CheckinData[]> => {
    try {
      const checkinsRaw = await AsyncStorage.getItem(CHECKINS_KEY);
      return checkinsRaw ? JSON.parse(checkinsRaw) : [];
    } catch (error) {
      return [];
    }
  };

  const loadPage = async (page: number, allCheckins?: CheckinData[]) => {
    const checkinsToUse = allCheckins || await getAllCheckins();
    const startIndex = page * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    
    // Get paginated data
    const pageData = checkinsToUse.slice(startIndex, endIndex);
    
    if (page === 0) {
      setCheckins(pageData);
    } else {
      setCheckins(prev => [...prev, ...pageData]);
    }
    
    // Update pagination state
    setPagination(prev => ({
      ...prev,
      currentPage: page,
      hasMore: endIndex < checkinsToUse.length,
      loadingMore: false,
      refreshing: false
    }));
    
    // Cache the data by date
    cacheCheckinsByDate(pageData);
  };

  const cacheCheckinsByDate = (checkinsToCache: CheckinData[]) => {
    checkinsToCache.forEach(checkin => {
      const dateKey = new Date(checkin.date).toDateString();
      if (!checkinCache.has(dateKey)) {
        checkinCache.set(dateKey, []);
      }
      checkinCache.get(dateKey)!.push(checkin);
    });
  };

  const loadMoreData = async () => {
    if (pagination.loadingMore || !pagination.hasMore) return;
    
    setPagination(prev => ({ ...prev, loadingMore: true }));
    
    try {
      const allCheckins = await getAllCheckins();
      const nextPage = pagination.currentPage + 1;
      await loadPage(nextPage, allCheckins);
    } catch (error) {
      Alert.alert('Error', 'Failed to load more data');
      setPagination(prev => ({ ...prev, loadingMore: false }));
    }
  };

  const onRefresh = async () => {
    setPagination(prev => ({ ...prev, refreshing: true }));
    
    try {
      const allCheckins = await getAllCheckins();
      setPagination(prev => ({ 
        ...prev, 
        totalItems: allCheckins.length,
        currentPage: 0,
        hasMore: allCheckins.length > ITEMS_PER_PAGE
      }));
      
      // Clear cache and reload first page
      checkinCache.clear();
      await loadPage(0, allCheckins);
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh data');
      setPagination(prev => ({ ...prev, refreshing: false }));
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      });
    }
  };

  const formatTime = (hour: number, minute: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
  };

  const getMoodEmoji = (mood: string) => {
    const moodEmojis: Record<string, string> = {
      happy: '😊',
      sad: '😔',
      anxious: '😰',
      angry: '😡',
      calm: '😌',
      excited: '🤩',
      stressed: '😣',
      tired: '😴',
      grateful: '🙏',
      overwhelmed: '🥵',
      mixed: '😐',
      content: '😌',
      okay: '😐',
      neutral: '😐',
      frustrated: '😤'
    };
    return moodEmojis[mood] || '😐';
  };

  const renderCheckinItem = ({ item, index }: { item: CheckinData; index: number }) => {
    const isFirstOfDay = index === 0 || 
      formatDate(sortedCheckins[index - 1].date) !== formatDate(item.date);

    return (
      <Animatable.View
        animation="fadeInUp"
        delay={index * 50}
        duration={300}
        style={styles.checkinContainer}
      >
        {isFirstOfDay && (
          <View style={styles.dateHeader}>
            <Text style={styles.dateText}>{formatDate(item.date)}</Text>
          </View>
        )}
        
        <View style={styles.checkinItem}>
          <View style={styles.checkinHeader}>
            <View style={styles.moodTimeContainer}>
              <MoodLeaf mood={item.mood} size="small" />
              <Text style={styles.timeText}>{formatTime(item.hour, item.minute)}</Text>
            </View>
            
            <View style={styles.entryTypeContainer}>
              {item.entryType === 'voice' && (
                <Ionicons name="mic" size={16} color="#666" />
              )}
              {item.entryType === 'photo' && (
                <Ionicons name="camera" size={16} color="#666" />
              )}
              {item.bodyMap && (
                <Ionicons name="body" size={16} color="#666" />
              )}
              {item.partId && (
                <Ionicons name="person" size={16} color="#666" />
              )}
              {item.restMode && (
                <Ionicons name="moon" size={16} color="#666" />
              )}
            </View>
          </View>
          
          {(item.reflection || item.thoughts) && (
            <Text style={styles.checkinText} numberOfLines={3}>
              {item.reflection || item.thoughts}
            </Text>
          )}
        </View>
      </Animatable.View>
    );
  };

  const renderFooter = () => {
    if (!pagination.loadingMore) return null;
    
    return (
      <View style={styles.loadingFooter}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.loadingText}>Loading more...</Text>
      </View>
    );
  };

  const renderEmpty = () => {
    if (pagination.loading) return null;
    
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="journal-outline" size={64} color="#ccc" />
        <Text style={styles.emptyTitle}>No Check-ins Yet</Text>
        <Text style={styles.emptyText}>
          Start your journey by completing your first check-in
        </Text>
        <TouchableOpacity
          style={styles.startButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.startButtonText}>Start Check-in</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (pagination.loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading your history...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Check-in History</Text>
        <View style={styles.headerRight}>
          <Text style={styles.totalCount}>{pagination.totalItems} entries</Text>
        </View>
      </View>

      <OptimizedFlatList
        data={sortedCheckins}
        renderItem={renderCheckinItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={pagination.refreshing}
            onRefresh={onRefresh}
            colors={['#007AFF']}
            tintColor="#007AFF"
          />
        }
        onEndReached={loadMoreData}
        onEndReachedThreshold={0.1}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={21}
        initialNumToRender={15}
        getItemLayout={(data, index) => ({
          length: 80, // Approximate item height
          offset: 80 * index,
          index,
        })}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    textAlign: 'center',
  },
  headerRight: {
    minWidth: 60,
  },
  totalCount: {
    fontSize: 14,
    color: '#666',
    textAlign: 'right',
  },
  listContainer: {
    paddingBottom: 20,
  },
  checkinContainer: {
    marginBottom: 8,
  },
  dateHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f0f2f5',
  },
  dateText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  checkinItem: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  checkinHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  entryTypeContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  checkinText: {
    fontSize: 15,
    color: '#1a1a1a',
    lineHeight: 20,
  },
  loadingFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 24,
  },
  startButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

function CheckinHistoryScreenWithErrorBoundary() {
  return (
    <ErrorBoundary componentName="CheckinHistoryScreen">
      <CheckinHistoryScreen navigation={undefined} />
    </ErrorBoundary>
  );
}

export default CheckinHistoryScreenWithErrorBoundary; 