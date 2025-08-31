#!/usr/bin/env node

/**
 * Script to remove TODO comments from the codebase
 * Usage: node scripts/remove-todos.js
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
  /\/\/\s*TODO.*$/gm,
  /\/\/\s*FIXME.*$/gm,
  /\/\/\s*HACK.*$/gm,
  /\/\/\s*NOTE.*$/gm,
  /\/\*\s*TODO.*?\*\//gs,
  /\/\*\s*FIXME.*?\*\//gs,
  /\/\*\s*HACK.*?\*\//gs,
];

function removeTodos(content) {
  let modifiedContent = content;
  
  patterns.forEach(pattern => {
    modifiedContent = modifiedContent.replace(pattern, '');
  });
  
  // Remove empty lines that might be left after removing comments
  modifiedContent = modifiedContent.replace(/\n\s*\n\s*\n/g, '\n\n');
  
  return modifiedContent;
}

function processFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const originalContent = content;
    const modifiedContent = removeTodos(content);
    
    if (originalContent !== modifiedContent) {
      fs.writeFileSync(filePath, modifiedContent);
      console.log(`✅ Cleaned TODOs: ${filePath}`);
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
  console.log('🧹 Starting TODO cleanup...');
  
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
  
  console.log(`\n✨ TODO cleanup complete!`);
  console.log(`📊 Files processed: ${totalFiles}`);
  console.log(`🧹 Files cleaned: ${cleanedFiles}`);
}

if (require.main === module) {
  main();
}

module.exports = { removeTodos, processFile, processDirectory }; 