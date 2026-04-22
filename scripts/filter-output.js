// Filter script to suppress RangeNotSatisfiableError from React dev server
// This is a harmless error that occurs when serving static files with Range headers

const { spawn } = require('child_process');
const path = require('path');

const reactScriptsPath = path.join(__dirname, '..', 'node_modules', '.bin', 'react-scripts');
const args = process.argv.slice(2);

// Determine the command based on OS
const isWindows = process.platform === 'win32';
const command = isWindows ? 'react-scripts.cmd' : 'react-scripts';

const child = spawn(command, args, {
  cwd: path.join(__dirname, '..'),
  stdio: ['inherit', 'pipe', 'pipe'],
  shell: isWindows,
  env: process.env
});

// Filter stdout
child.stdout.on('data', (data) => {
  const output = data.toString();
  if (!output.includes('RangeNotSatisfiableError') && 
      !output.includes('Range Not Satisfiable')) {
    process.stdout.write(data);
  }
});

// Filter stderr to suppress RangeNotSatisfiableError
child.stderr.on('data', (data) => {
  const output = data.toString();
  if (!output.includes('RangeNotSatisfiableError') && 
      !output.includes('Range Not Satisfiable')) {
    process.stderr.write(data);
  }
});

child.on('close', (code) => {
  process.exit(code || 0);
});

child.on('error', (error) => {
  console.error('Error starting React scripts:', error);
  process.exit(1);
});

