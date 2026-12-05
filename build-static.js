// Simple static build script for Vercel deployment
const fs = require('fs');
const path = require('path');

console.log('Starting static build...');

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  fs.rmSync(distDir, { recursive: true, force: true });
}
fs.mkdirSync(distDir, { recursive: true });

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursiveSync(
        path.join(src, childItemName),
        path.join(dest, childItemName)
      );
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Copy root entry & asset directories
const itemsToCopy = [
  'index.html',
  'server.js',
  'styles',
  'scripts',
  'assets',
  'components',
  'demos'
];

console.log('Copying files...');
itemsToCopy.forEach((item) => {
  const srcPath = path.join(__dirname, item);
  const destPath = path.join(distDir, item);

  if (fs.existsSync(srcPath)) {
    console.log(`Copying ${item}...`);
    copyRecursiveSync(srcPath, destPath);
  } else {
    console.log(`Skipping ${item} (not found)`);
  }
});

// Flatten pages/*.html to dist/*.html so root-relative routes (/about.html, etc.) work identically
const pagesDir = path.join(__dirname, 'pages');
if (fs.existsSync(pagesDir)) {
  fs.readdirSync(pagesDir)
    .filter((file) => file.endsWith('.html'))
    .forEach((file) => {
      console.log(`Copying pages/${file} -> dist/${file}...`);
      fs.copyFileSync(path.join(pagesDir, file), path.join(distDir, file));
    });
}

console.log('Static build completed successfully!');
console.log('Output directory: dist/');
