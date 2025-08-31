// Mock for TensorFlow.js to avoid ES module issues in tests
module.exports = {
  // Basic tensor operations
  tensor: jest.fn(),
  tensor2d: jest.fn(),
  tensor1d: jest.fn(),
  scalar: jest.fn(),
  
  // Model operations
  loadLayersModel: jest.fn(),
  sequential: jest.fn(),
  layers: {
    dense: jest.fn(),
    lstm: jest.fn(),
    dropout: jest.fn(),
  },
  
  // Training operations
  train: {
    adam: jest.fn(),
    sgd: jest.fn(),
  },
  
  // Utility functions
  tidy: jest.fn((fn) => fn()),
  keep: jest.fn(),
  dispose: jest.fn(),
  
  // Backend operations
  setBackend: jest.fn(),
  ready: jest.fn(() => Promise.resolve()),
  
  // Memory management
  memory: {
    numTensors: 0,
    numBytes: 0,
  },
  
  // Browser operations (mocked for React Native)
  browser: {
    fromPixels: jest.fn(),
    toPixels: jest.fn(),
  },
  
  // Environment
  ENV: {
    set: jest.fn(),
    get: jest.fn(),
  },
  
  // Version
  version: '3.0.0',
}; 