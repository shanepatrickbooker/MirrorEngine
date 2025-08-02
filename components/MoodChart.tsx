import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

interface MoodData {
  time: string;
  moodScore: number;
  mood: string;
  date: string;
}

interface MoodChartProps {
  data: MoodData[];
}

export default function MoodChart({ data }: MoodChartProps) {
  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No mood data to display</Text>
      </View>
    );
  }

  const maxScore = 10;
  const minScore = 0;
  const chartHeight = 200;
  const chartWidth = width - 80;
  const pointRadius = 4;
  const lineWidth = 2;

  // Calculate points for the line chart
  const points = data.map((item, index) => {
    const x = (index / (data.length - 1)) * chartWidth;
    const y = chartHeight - ((item.moodScore - minScore) / (maxScore - minScore)) * chartHeight;
    return { x, y, item };
  });

  // Create SVG-like path for the line
  const createLinePath = () => {
    if (points.length < 2) return '';
    
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    return path;
  };

  // Create area fill path
  const createAreaPath = () => {
    if (points.length < 2) return '';
    
    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x} ${points[i].y}`;
    }
    path += ` L ${points[points.length - 1].x} ${chartHeight}`;
    path += ` L ${points[0].x} ${chartHeight}`;
    path += ' Z';
    return path;
  };

  return (
    <View style={styles.container}>
      {/* Y-axis labels */}
      <View style={styles.yAxis}>
        {[10, 8, 6, 4, 2, 0].map((score) => (
          <Text key={score} style={styles.yAxisLabel}>
            {score}
          </Text>
        ))}
      </View>

      {/* Chart area */}
      <View style={styles.chartContainer}>
        {/* Grid lines */}
        <View style={styles.gridContainer}>
          {[10, 8, 6, 4, 2, 0].map((score) => {
            const y = chartHeight - ((score - minScore) / (maxScore - minScore)) * chartHeight;
            return (
              <View
                key={score}
                style={[
                  styles.gridLine,
                  {
                    top: y,
                    width: chartWidth,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Area fill (simulated with View) */}
        <View style={styles.areaContainer}>
          {points.map((point, index) => {
            if (index === 0) return null;
            const prevPoint = points[index - 1];
            const height = chartHeight - point.y;
            const width = point.x - prevPoint.x;
            const left = prevPoint.x;
            const top = point.y;
            
            return (
              <View
                key={index}
                style={[
                  styles.areaSegment,
                  {
                    left,
                    top,
                    width,
                    height,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Line (simulated with View segments) */}
        <View style={styles.lineContainer}>
          {points.map((point, index) => {
            if (index === 0) return null;
            const prevPoint = points[index - 1];
            const length = Math.sqrt(
              Math.pow(point.x - prevPoint.x, 2) + Math.pow(point.y - prevPoint.y, 2)
            );
            const angle = Math.atan2(point.y - prevPoint.y, point.x - prevPoint.x);
            
            return (
              <View
                key={index}
                style={[
                  styles.lineSegment,
                  {
                    left: prevPoint.x,
                    top: prevPoint.y,
                    width: length,
                    height: lineWidth,
                    transform: [{ rotate: `${angle}rad` }],
                    transformOrigin: '0 0',
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Data points */}
        <View style={styles.pointsContainer}>
          {points.map((point, index) => (
            <View
              key={index}
              style={[
                styles.dataPoint,
                {
                  left: point.x - pointRadius,
                  top: point.y - pointRadius,
                },
              ]}
            />
          ))}
        </View>

        {/* X-axis labels */}
        <View style={styles.xAxis}>
          {data.map((item, index) => (
            <Text
              key={index}
              style={[
                styles.xAxisLabel,
                {
                  left: (index / (data.length - 1)) * chartWidth - 15,
                },
              ]}
            >
              {item.time}
            </Text>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    height: 240,
    marginVertical: 10,
  },
  emptyContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
  },
  yAxis: {
    width: 30,
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  yAxisLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'right',
  },
  chartContainer: {
    flex: 1,
    position: 'relative',
  },
  gridContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  gridLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  areaContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  areaSegment: {
    position: 'absolute',
    backgroundColor: 'rgba(51, 153, 255, 0.1)',
  },
  lineContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  lineSegment: {
    position: 'absolute',
    backgroundColor: '#3399ff',
  },
  pointsContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dataPoint: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3399ff',
    borderWidth: 2,
    borderColor: '#fff',
  },
  xAxis: {
    position: 'absolute',
    bottom: -20,
    left: 0,
    right: 0,
    height: 20,
  },
  xAxisLabel: {
    position: 'absolute',
    fontSize: 10,
    color: '#666',
    textAlign: 'center',
    width: 30,
  },
}); 