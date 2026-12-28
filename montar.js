// Junta tudo num único index.html, que funciona sem internet.
// Uso: node montar.js            grava index.html
//      node montar.js ARQ NOME   grava em ARQ com o título da obra já preenchido
const fs=require('fs'),path=require('path'),R=f=>fs.readFileSync(path.join(__dirname,'src',f),'utf8');
const [saida,obra]=[process.argv[2]||path.join(__dirname,'index.html'),process.argv[3]||''];
const js=[`const OBRA0=${JSON.stringify(obra)},GU=${R('guids.json').trim()};`,...['model.js','mep.js','terreno.js','pranchas.js','dxf.js','ifc.js','ui.js'].map(R)].join('\n');
fs.writeFileSync(saida,`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><script>{let t;try{t=localStorage.getItem('posbim_tema')}catch(e){}document.documentElement.dataset.tema=t=='claro'||t=='escuro'?t:matchMedia('(prefers-color-scheme: dark)').matches?'escuro':'claro'}</script><title>posbim · casa paramétrica</title><meta name="theme-color" content="#2c6e49"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icones/icone.svg"><link rel="apple-touch-icon" href="icones/icone-192.png">
<style>${R('estilo.css')}</style></head><body>
${R('pagina.html')}
<script>
${js}
</script></body></html>
`);console.log(saida);
