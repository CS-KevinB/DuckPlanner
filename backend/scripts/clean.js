const fs = require('fs');
const path = require('path');

function rmrf(target) {
  if (!fs.existsSync(target)) return;
  fs.rmSync(target, { recursive: true, force: true });
}

function deleteJsFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      deleteJsFiles(full);
    } else if (stat.isFile() && full.endsWith('.js')) {
      try {
        fs.unlinkSync(full);
      } catch (e) {
        // ignore
      }
    }
  }
}

const root = path.join(__dirname, '..');
rmrf(path.join(root, 'build'));
deleteJsFiles(path.join(root, 'src'));

// exit cleanly
process.exit(0);
