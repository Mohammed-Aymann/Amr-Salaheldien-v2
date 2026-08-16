const fs = require('fs');
const path = require('path');

const filePath = path.resolve('c:/projects/Amr-website/src/components/ui/sidebar.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Replace w-(--name) with w-[var(--name)]
content = content.replace(/w-\(--(.*?)\)/g, 'w-[var(--$1)]');
content = content.replace(/max-w-\(--(.*?)\)/g, 'max-w-[var(--$1)]');

// Replace (--spacing(4)) with 1rem
content = content.replace(/\(--spacing\(4\)\)/g, '1rem');
// Check for other --spacing usages if any
content = content.replace(/\(--spacing\((\d+)\)\)/g, (match, p1) => {
  return `${p1 * 0.25}rem`;
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('Fixed sidebar.tsx for Tailwind v3');
