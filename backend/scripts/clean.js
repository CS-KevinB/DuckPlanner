/**
 * Deletes the build directory and all its contents, then deletes all .js files
 * in the src directory.
 */
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// deletes the build directory and all its contents
function rmrf(target) {
  if (!fs.existsSync(target)) return;
  fs.rmSync(target, { recursive: true, force: true });
}

// deletes all .js files in the src directory
function deleteJsFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir)) {
    const full = path.join(dir, entry);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      deleteJsFiles(full);
    } else if (stat.isFile() && full.endsWith(".js")) {
      try {
        fs.unlinkSync(full);
      } catch (e) {
        // ignore
      }
    }
  }
}

const root = path.join(__dirname, "..");
rmrf(path.join(root, "build"));
deleteJsFiles(path.join(root, "src"));

// exit cleanly
process.exit(0);
