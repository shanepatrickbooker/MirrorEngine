import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorId: string;
  showDetails: boolean;
}

/**
 * Error Boundary Component
 * 
 * Catches JavaScript errors anywhere in the child component tree,
 * logs those errors, and displays a fallback UI instead of the crashed component.
 */
export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      showDetails: false,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
      errorId: ErrorBoundary.generateErrorId(),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({ errorInfo });
    
    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
    
    // Log error to storage for crash reporting
    this.logErrorToStorage(error, errorInfo);
  }

  private static generateErrorId(): string {
    return `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async logErrorToStorage(error: Error, errorInfo: ErrorInfo) {
    try {
      const errorLog = {
        id: this.state.errorId,
        timestamp: new Date().toISOString(),
        component: this.props.componentName || 'Unknown',
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
        errorInfo: {
          componentStack: errorInfo.componentStack,
        },
        userAgent: 'React Native',
        version: '1.0.0', 
      };

      const existingLogs = await AsyncStorage.getItem('@OWNLY:errorLogs');
      const logs = existingLogs ? JSON.parse(existingLogs) : [];
      logs.push(errorLog);
      
      // Keep only last 50 errors
      if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
      }
      
      await AsyncStorage.setItem('@OWNLY:errorLogs', JSON.stringify(logs));
    } catch (logError) {
      console.error('Failed to log error to storage:', logError);
    }
  }

  private handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      errorId: '',
      showDetails: false,
    });
  };

  private handleReportError = () => {
    Alert.alert(
      'Report Error',
      'This error has been logged and will be included in the next app update. Thank you for helping us improve MirrorEngine!',
      [{ text: 'OK' }]
    );
  };

  private toggleDetails = () => {
    this.setState(prevState => ({ showDetails: !prevState.showDetails }));
  };

  private getErrorMessage(): string {
    const { error } = this.state;
    if (!error) return 'An unexpected error occurred';

    // Provide user-friendly messages for common errors
    if (error.message.includes('Network request failed')) {
      return 'Connection error - please check your internet connection';
    }
    if (error.message.includes('AsyncStorage')) {
      return 'Storage error - please restart the app';
    }
    if (error.message.includes('JSON')) {
      return 'Data format error - please restart the app';
    }
    if (error.message.includes('Permission')) {
      return 'Permission denied - please check app permissions';
    }

    return 'Something went wrong - please try again';
  }

  private getErrorSuggestion(): string {
    const { error } = this.state;
    if (!error) return '';

    if (error.message.includes('Network request failed')) {
      return 'Try checking your internet connection and restarting the app.';
    }
    if (error.message.includes('AsyncStorage')) {
      return 'Try restarting the app. If the problem persists, you may need to reinstall.';
    }
    if (error.message.includes('JSON')) {
      return 'Try restarting the app. Your data should be safe.';
    }
    if (error.message.includes('Permission')) {
      return 'Go to Settings > MirrorEngine and enable the required permissions.';
    }

    return 'Try restarting the app or contact support if the problem continues.';
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <SafeAreaView style={styles.container}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            <Animatable.View 
              animation="fadeInUp" 
              delay={100} 
              style={styles.errorContainer}
            >
              <Animatable.View 
                animation="pulse" 
                iterationCount="infinite" 
                duration={2000}
                style={styles.iconContainer}
              >
                <Text style={styles.errorIcon}>⚠️</Text>
              </Animatable.View>

              <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
              
              <Text style={styles.errorMessage}>
                {this.getErrorMessage()}
              </Text>

              <Text style={styles.errorSuggestion}>
                {this.getErrorSuggestion()}
              </Text>

              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.button, styles.retryButton]}
                  onPress={this.handleRetry}
                >
                  <Text style={styles.retryButtonText}>Try Again</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.button, styles.reportButton]}
                  onPress={this.handleReportError}
                >
                  <Text style={styles.reportButtonText}>Report Error</Text>
                </TouchableOpacity>
              </View>

              {__DEV__ && (
                <TouchableOpacity
                  style={styles.detailsButton}
                  onPress={this.toggleDetails}
                >
                  <Text style={styles.detailsButtonText}>
                    {this.state.showDetails ? 'Hide Details' : 'Show Details'}
                  </Text>
                </TouchableOpacity>
              )}

              {__DEV__ && this.state.showDetails && (
                <Animatable.View 
                  animation="fadeIn" 
                  style={styles.detailsContainer}
                >
                  <Text style={styles.detailsTitle}>Error Details (Development)</Text>
                  <Text style={styles.detailsText}>
                    <Text style={styles.detailsLabel}>Error ID:</Text> {this.state.errorId}
                  </Text>
                  <Text style={styles.detailsText}>
                    <Text style={styles.detailsLabel}>Component:</Text> {this.props.componentName || 'Unknown'}
                  </Text>
                  <Text style={styles.detailsText}>
                    <Text style={styles.detailsLabel}>Message:</Text> {this.state.error?.message}
                  </Text>
                  {this.state.errorInfo && (
                    <Text style={styles.detailsText}>
                      <Text style={styles.detailsLabel}>Stack:</Text> {this.state.errorInfo.componentStack}
                    </Text>
                  )}
                </Animatable.View>
              )}
            </Animatable.View>
          </ScrollView>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  errorContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  iconContainer: {
    marginBottom: 16,
  },
  errorIcon: {
    fontSize: 48,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 16,
    color: '#34495e',
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 22,
  },
  errorSuggestion: {
    fontSize: 14,
    color: '#7f8c8d',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: '#3498db',
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  reportButton: {
    backgroundColor: '#ecf0f1',
    borderWidth: 1,
    borderColor: '#bdc3c7',
  },
  reportButtonText: {
    color: '#2c3e50',
    fontSize: 16,
    fontWeight: '600',
  },
  detailsButton: {
    paddingVertical: 8,
  },
  detailsButtonText: {
    color: '#7f8c8d',
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  detailsContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e9ecef',
    width: '100%',
  },
  detailsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  detailsText: {
    fontSize: 12,
    color: '#34495e',
    marginBottom: 4,
    fontFamily: 'monospace',
  },
  detailsLabel: {
    fontWeight: 'bold',
  },
});

/**
 * Higher-order component to wrap components with error boundary
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  componentName?: string,
  fallback?: ReactNode
) {
  return function WrappedComponent(props: P) {
    return (
      <ErrorBoundary componentName={componentName} fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

/**
 * Hook for handling async errors
 */
export function useAsyncError() {
  const [, setError] = React.useState();
  return React.useCallback(
    (e: Error) => {
      setError(() => {
        throw e;
      });
    },
    []
  );
}

/**
 * Utility function to wrap async functions with error handling
 */
export function withErrorHandling<T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  errorMessage?: string
): (...args: T) => Promise<R | null> {
  return async (...args: T): Promise<R | null> => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(errorMessage || 'Async function error:', error);
      // You could also log to a service here
      return null;
    }
  };
} 