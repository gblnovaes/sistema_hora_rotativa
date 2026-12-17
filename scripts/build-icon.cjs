/**
 * Gera build/icon.ico a partir de build/icon.png.
 * Rode com: node scripts/build-icon.cjs
 */
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');

async function main() {
  const pngToIco = (await import('png-to-ico')).default;
  const png = join(__dirname, '..', 'build', 'icon.png');
  const ico = join(__dirname, '..', 'build', 'icon.ico');
  writeFileSync(ico, await pngToIco(png));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
