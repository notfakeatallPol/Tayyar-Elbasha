const esbuild = require('esbuild');
const code = require('node:fs').readFileSync(0, 'utf8');
process.stdout.write(esbuild.transformSync(code, {
 loader:process.argv[2], target:'es2020', minify:true,
 charset:'utf8', legalComments:'none'
}).code);
