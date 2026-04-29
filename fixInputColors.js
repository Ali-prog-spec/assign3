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
      
      content = content.replace(/(<input[^>]*className=")([^"]*)(")/g, function(match, p1, p2, p3) {
        if (!p2.includes('text-black')) {
          return p1 + p2 + ' text-black' + p3;
        }
        return match;
      });

      content = content.replace(/(<select[^>]*className=")([^"]*)(")/g, function(match, p1, p2, p3) {
        if (!p2.includes('text-black')) {
          return p1 + p2 + ' text-black' + p3;
        }
        return match;
      });

      fs.writeFileSync(fullPath, content, 'utf8');
    }
  });
}

replaceInFiles(path.join(__dirname, 'app'));
console.log('Added text-black to all inputs and selects!');
