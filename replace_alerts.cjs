const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const original = content;
      
      let hasChanges = false;
      
      // regex to match alert('...') or alert(`...`)
      content = content.replace(/alert\((['"`])(.*?)\1\)/g, (match, quote, msg) => {
        hasChanges = true;
        const lower = msg.toLowerCase();
        if (lower.includes('error') || lower.includes('⚠️') || lower.includes('خطأ')) {
          return `toast.error(${quote}${msg}${quote})`;
        } else if (lower.includes('success')) {
          return `toast.success(${quote}${msg}${quote})`;
        } else {
          return `toast.info(${quote}${msg}${quote})`;
        }
      });
      
      // Handle alert(error.message) or alert(...)
      content = content.replace(/alert\(([^'"`].*?)\)/g, (match, expr) => {
        if(expr.includes('error') || expr.includes('Error')) {
           hasChanges = true;
           return `toast.error(${expr})`;
        }
        hasChanges = true;
        return `toast.info(${expr})`;
      });
      
      if (hasChanges && original !== content) {
        if (!content.includes('import { toast }')) {
          content = 'import { toast } from "sonner";\n' + content;
        }
        fs.writeFileSync(fullPath, content);
        console.log('Updated: ' + fullPath);
      }
    }
  }
}
processDir('./src/pages');
processDir('./src/components/layout');
