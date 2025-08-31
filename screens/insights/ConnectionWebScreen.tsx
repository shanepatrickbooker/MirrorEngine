import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  SafeAreaView,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Svg, { Line, Circle, Text as SvgText, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Animatable from 'react-native-animatable';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface ConnectionNode {
  id: string;
  type: 'emotion' | 'body' | 'part';
  label: string;
  x: number;
  y: number;
  size: number;
  color: string;
  strength: number;
  connections: string[];
}

interface Connection {
  from: string;
  to: string;
  strength: number;
  color: string;
}

export default function ConnectionWebScreen() {
  const navigation = useNavigation();
  const [nodes, setNodes] = useState<ConnectionNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNode, setSelectedNode] = useState<ConnectionNode | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadConnectionData();
  }, []);

  const loadConnectionData = async () => {
    try {
      setIsLoading(true);
      
      const checkinsRaw = await AsyncStorage.getItem('checkins');
      if (!checkinsRaw) {
        setNodes([]);
        setConnections([]);
        setIsLoading(false);
        return;
      }

      const checkins = JSON.parse(checkinsRaw);
      if (checkins.length < 3) {
        setNodes([]);
        setConnections([]);
        setIsLoading(false);
        return;
      }

      // Analyze connections between emotions, body sensations, and parts
      const { nodes: connectionNodes, connections: connectionData } = analyzeConnections(checkins);
      setNodes(connectionNodes);
      setConnections(connectionData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load connection data');
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeConnections = (checkins: any[]) => {
    const nodes: ConnectionNode[] = [];
    const connections: Connection[] = [];
    const nodeMap = new Map<string, ConnectionNode>();
    const connectionMap = new Map<string, number>();

    // Extract emotions, body sensations, and parts from check-ins
    checkins.forEach(checkin => {
      // Add emotion node
      if (checkin.mood) {
        const emotionId = `emotion_${checkin.mood}`;
        if (!nodeMap.has(emotionId)) {
          nodeMap.set(emotionId, {
            id: emotionId,
            type: 'emotion',
            label: checkin.mood,
            x: 0,
            y: 0,
            size: 0,
            color: getEmotionColor(checkin.mood),
            strength: 0,
            connections: []
          });
        }
        const emotionNode = nodeMap.get(emotionId)!;
        emotionNode.strength += 1;
      }

      // Add body sensations if available
      if (checkin.bodySensations && Array.isArray(checkin.bodySensations)) {
        checkin.bodySensations.forEach((sensation: string) => {
          const bodyId = `body_${sensation}`;
          if (!nodeMap.has(bodyId)) {
            nodeMap.set(bodyId, {
              id: bodyId,
              type: 'body',
              label: sensation,
              x: 0,
              y: 0,
              size: 0,
              color: getBodyColor(sensation),
              strength: 0,
              connections: []
            });
          }
          const bodyNode = nodeMap.get(bodyId)!;
          bodyNode.strength += 1;
        });
      }

      // Add parts if available
      if (checkin.partId) {
        const partId = `part_${checkin.partId}`;
        if (!nodeMap.has(partId)) {
          nodeMap.set(partId, {
            id: partId,
            type: 'part',
            label: getPartName(checkin.partId),
            x: 0,
            y: 0,
            size: 0,
            color: getPartColor(checkin.partId),
            strength: 0,
            connections: []
          });
        }
        const partNode = nodeMap.get(partId)!;
        partNode.strength += 1;
      }

      // Create connections between co-occurring elements
      if (checkin.mood) {
        const emotionId = `emotion_${checkin.mood}`;
        
        // Connect emotion to body sensations
        if (checkin.bodySensations && Array.isArray(checkin.bodySensations)) {
          checkin.bodySensations.forEach((sensation: string) => {
            const bodyId = `body_${sensation}`;
            const connectionKey = `${emotionId}-${bodyId}`;
            connectionMap.set(connectionKey, (connectionMap.get(connectionKey) || 0) + 1);
          });
        }

        // Connect emotion to parts
        if (checkin.partId) {
          const partId = `part_${checkin.partId}`;
          const connectionKey = `${emotionId}-${partId}`;
          connectionMap.set(connectionKey, (connectionMap.get(connectionKey) || 0) + 1);
        }
      }
    });

    // Position nodes in a circular layout
    const nodeArray = Array.from(nodeMap.values());
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2 - 100;
    const radius = Math.min(screenWidth, screenHeight) / 3;

    nodeArray.forEach((node, index) => {
      const angle = (index / nodeArray.length) * 2 * Math.PI;
      node.x = centerX + Math.cos(angle) * radius;
      node.y = centerY + Math.sin(angle) * radius;
      node.size = Math.max(20, Math.min(40, node.strength * 3));
    });

    // Create connection objects
    connectionMap.forEach((strength, key) => {
      const [fromId, toId] = key.split('-');
      if (nodeMap.has(fromId) && nodeMap.has(toId)) {
        connections.push({
          from: fromId,
          to: toId,
          strength: strength,
          color: getConnectionColor(strength)
        });
      }
    });

    return { nodes: nodeArray, connections };
  };

  const getEmotionColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      happy: '#4ECDC4',
      excited: '#FF6B6B',
      grateful: '#45B7D1',
      calm: '#96CEB4',
      content: '#FFEAA7',
      neutral: '#DDA0DD',
      tired: '#A8E6CF',
      sad: '#6C5CE7',
      anxious: '#FF8B94',
      stressed: '#FDCB6E',
      angry: '#E17055',
      overwhelmed: '#B2BEC3'
    };
    return colors[emotion] || '#DDA0DD';
  };

  const getBodyColor = (sensation: string) => {
    const colors: { [key: string]: string } = {
      tension: '#FF8B94',
      warmth: '#FF6B6B',
      heaviness: '#6C5CE7',
      lightness: '#4ECDC4',
      tingling: '#45B7D1',
      pressure: '#FDCB6E',
      pain: '#E17055',
      relaxation: '#96CEB4'
    };
    return colors[sensation] || '#A8E6CF';
  };

  const getPartColor = (partId: string) => {
    const colors: { [key: string]: string } = {
      'inner-critic': '#FF8B94',
      'inner-child': '#4ECDC4',
      'perfectionist': '#FDCB6E',
      'protector': '#45B7D1',
      'people-pleaser': '#96CEB4',
      'rebel': '#FF6B6B',
      'manager': '#6C5CE7',
      'firefighter': '#E17055',
      'exile': '#B2BEC3',
      'self': '#4ECDC4'
    };
    return colors[partId] || '#DDA0DD';
  };

  const getPartName = (partId: string) => {
    const names: { [key: string]: string } = {
      'inner-critic': 'Inner Critic',
      'inner-child': 'Inner Child',
      'perfectionist': 'Perfectionist',
      'protector': 'Protector',
      'people-pleaser': 'People Pleaser',
      'rebel': 'Inner Rebel',
      'manager': 'Manager',
      'firefighter': 'Firefighter',
      'exile': 'Exile',
      'self': 'True Self',
    };
    return names[partId] || partId;
  };

  const getConnectionColor = (strength: number) => {
    if (strength >= 5) return '#FF6B6B';
    if (strength >= 3) return '#4ECDC4';
    if (strength >= 2) return '#45B7D1';
    return '#96CEB4';
  };

  const handleNodePress = (node: ConnectionNode) => {
    setSelectedNode(selectedNode?.id === node.id ? null : node);
  };

  const getNodeTypeIcon = (type: string) => {
    switch (type) {
      case 'emotion': return '💭';
      case 'body': return '🫀';
      case 'part': return '🧠';
      default: return '●';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>Connection Web</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Animatable.View animation="fadeIn" duration={1000}>
          <Text style={styles.subtitle}>Your Inner Connections</Text>
          <Text style={styles.description}>
            See how your emotions, body sensations, and inner parts interconnect and influence each other.
          </Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Analyzing your patterns...</Text>
            </View>
          ) : nodes.length === 0 ? (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataEmoji}>🕸️</Text>
              <Text style={styles.noDataTitle}>Your Connection Web Awaits</Text>
              <Text style={styles.noDataMessage}>
                Complete more check-ins with body sensations and parts to see how your inner elements connect.
              </Text>
            </View>
          ) : (
            <>
              {/* Connection Web Visualization */}
              <View style={styles.webContainer}>
                <Svg width={screenWidth - 40} height={screenHeight - 300} style={styles.webSvg}>
                  <Defs>
                    <LinearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <Stop offset="0%" stopColor="#ffffff" stopOpacity={0.8} />
                      <Stop offset="100%" stopColor="#f0f0f0" stopOpacity={0.6} />
                    </LinearGradient>
                  </Defs>

                  {/* Connection lines */}
                  {connections.map((connection, index) => {
                    const fromNode = nodes.find(n => n.id === connection.from);
                    const toNode = nodes.find(n => n.id === connection.to);
                    
                    if (!fromNode || !toNode) return null;

                    const strokeWidth = Math.max(1, Math.min(4, connection.strength));
                    
                    return (
                      <Line
                        key={`connection-${index}`}
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={connection.color}
                        strokeWidth={strokeWidth}
                        opacity={0.7}
                      />
                    );
                  })}

                  {/* Nodes */}
                  {nodes.map((node) => (
                    <Circle
                      key={node.id}
                      cx={node.x}
                      cy={node.y}
                      r={node.size}
                      fill={node.color}
                      stroke="#fff"
                      strokeWidth={3}
                      onPress={() => handleNodePress(node)}
                    />
                  ))}

                  {/* Node labels */}
                  {nodes.map((node) => (
                    <SvgText
                      key={`label-${node.id}`}
                      x={node.x}
                      y={node.y + node.size + 15}
                      fontSize="12"
                      fill="#333"
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      {node.label}
                    </SvgText>
                  ))}
                </Svg>
              </View>

              {/* Selected Node Details */}
              {selectedNode && (
                <Animatable.View animation="slideInUp" style={styles.detailCard}>
                  <View style={styles.detailHeader}>
                    <Text style={styles.detailIcon}>{getNodeTypeIcon(selectedNode.type)}</Text>
                    <Text style={styles.detailTitle}>{selectedNode.label}</Text>
                    <TouchableOpacity onPress={() => setSelectedNode(null)}>
                      <Ionicons name="close" size={20} color="#666" />
                    </TouchableOpacity>
                  </View>
                  
                  <View style={styles.detailContent}>
                    <Text style={styles.detailType}>
                      {selectedNode.type.charAt(0).toUpperCase() + selectedNode.type.slice(1)} Pattern
                    </Text>
                    <Text style={styles.detailStrength}>
                      Appeared {selectedNode.strength} time{selectedNode.strength !== 1 ? 's' : ''}
                    </Text>
                    
                    {/* Show connections for this node */}
                    <Text style={styles.connectionsTitle}>Connected to:</Text>
                    {connections
                      .filter(c => c.from === selectedNode.id || c.to === selectedNode.id)
                      .map((connection, index) => {
                        const otherNodeId = connection.from === selectedNode.id ? connection.to : connection.from;
                        const otherNode = nodes.find(n => n.id === otherNodeId);
                        if (!otherNode) return null;
                        
                        return (
                          <View key={index} style={styles.connectionItem}>
                            <Text style={styles.connectionIcon}>{getNodeTypeIcon(otherNode.type)}</Text>
                            <Text style={styles.connectionLabel}>{otherNode.label}</Text>
                            <Text style={styles.connectionStrength}>
                              {connection.strength} connection{connection.strength !== 1 ? 's' : ''}
                            </Text>
                          </View>
                        );
                      })}
                  </View>
                </Animatable.View>
              )}

              {/* Legend */}
              <Animatable.View animation="fadeInUp" delay={600} style={styles.legendCard}>
                <Text style={styles.legendTitle}>Connection Types</Text>
                <View style={styles.legendGrid}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#FF6B6B' }]} />
                    <Text style={styles.legendText}>Strong Connection</Text>
                    <Text style={styles.legendDesc}>5+ co-occurrences</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#4ECDC4' }]} />
                    <Text style={styles.legendText}>Moderate Connection</Text>
                    <Text style={styles.legendDesc}>3-4 co-occurrences</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: '#45B7D1' }]} />
                    <Text style={styles.legendText}>Weak Connection</Text>
                    <Text style={styles.legendDesc}>2 co-occurrences</Text>
                  </View>
                </View>
              </Animatable.View>
            </>
          )}
        </Animatable.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  subtitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 22,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  noDataContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  noDataEmoji: {
    fontSize: 60,
    marginBottom: 20,
  },
  noDataTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  noDataMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  webContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  webSvg: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  detailIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  detailContent: {
    gap: 8,
  },
  detailType: {
    fontSize: 14,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  detailStrength: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  connectionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 15,
    marginBottom: 10,
  },
  connectionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    marginBottom: 8,
  },
  connectionIcon: {
    fontSize: 16,
    marginRight: 10,
  },
  connectionLabel: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  connectionStrength: {
    fontSize: 12,
    color: '#666',
  },
  legendCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  legendTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  legendGrid: {
    gap: 15,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
  },
  legendText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  legendDesc: {
    fontSize: 12,
    color: '#666',
  },
}); 