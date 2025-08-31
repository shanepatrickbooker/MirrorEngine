#!/usr/bin/env node

/**
 * Script to remove console.log statements from the codebase
 * Usage: node scripts/remove-console-logs.js
 */

const fs = require('fs');
const path = require('path');

// Directories to process
const directories = [
  './components',
  './screens',
  './utils',
  './navigation',
  './App.tsx'
];

// File extensions to process
const extensions = ['.ts', '.tsx'];

// Patterns to remove
const patterns = [
  /console\.log\([^)]*\);?\s*/g,
  /console\.warn\([^)]*\);?\s*/g,
  /console\.error\([^)]*\);?\s*/g,
  /console\.debug\([^)]*\);?\s*/g,
  /console\.info\([^)]*\);?\s*/g,
];

// Keep console.error for actual error handling
const keepPatterns = [
  /console\.error\([^)]*error[^)]*\);?\s*/gi,
  /console\.error\([^)]*Error[^)]*\);?\s*/gi,
];

function shouldKeepLine(line) {
  return keepPatterns.some(pattern => pattern.test(line));
}

function removeConsoleLogs(content) {
  let modifiedContent = content;
  
  // Remove console statements that shouldn't be kept
  patterns.forEach(pattern => {
    modifiedContent = modifiedContent.replace(pattern, (match, offset, string) => {
      // Check if this line should be kept
      if (shouldKeepLine(match)) {
        return match;
      }
      return '';
    });
  });
  
  return modifiedContent;
}

function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    const modifiedContent = removeConsoleLogs(content);
    
    if (originalContent !== modifiedContent) {
      fs.writeFileSync(filePath, modifiedContent);
      console.log(`✅ Cleaned: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

function processDirectory(dirPath) {
  if (!fs.existsSync(dirPath)) {
    return;
  }
  
  const items = fs.readdirSync(dirPath);
  
  items.forEach(item => {
    const fullPath = path.join(dirPath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      processDirectory(fullPath);
    } else if (stat.isFile() && extensions.includes(path.extname(item))) {
      processFile(fullPath);
    }
  });
}

function main() {
  console.log('🧹 Starting console.log cleanup...');
  
  let totalFiles = 0;
  let cleanedFiles = 0;
  
  directories.forEach(dir => {
    if (dir === './App.tsx') {
      if (processFile(dir)) {
        cleanedFiles++;
      }
      totalFiles++;
    } else {
      processDirectory(dir);
    }
  });
  
  console.log(`\n✨ Cleanup complete!`);
  console.log(`📊 Files processed: ${totalFiles}`);
  console.log(`🧹 Files cleaned: ${cleanedFiles}`);
}

if (require.main === module) {
  main();
}

module.exports = { removeConsoleLogs, processFile, processDirectory }; 