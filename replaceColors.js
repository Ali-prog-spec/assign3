const fs = require('fs');
const path = require('path');

function replaceInFiles(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInFiles(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      content = content.replace(/text-gray-500/g, 'text-black');
      content = content.replace(/text-gray-600/g, 'text-black');
      content = content.replace(/text-gray-700/g, 'text-black');
      fs.writeFileSync(fullPath, content, 'utf8');
    }
  });
}

replaceInFiles(path.join(__dirname, 'app'));
console.log('Replaced all gray text with black!');
