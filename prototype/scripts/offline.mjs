// Convert the Vite production output into one self-contained file:// document.
// Keep UTF-8 and inline modules so a user can open it without a local server.
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'

const base = new URL('../dist/', import.meta.url)
const files = readdirSync(new URL('assets/',base))
const content = name => readFileSync(new URL('assets/'+name,base))
const asset = suffix => {
  const matches = files.filter(name=>name.endsWith(suffix))
  if(matches.length!==1) throw Error('Expected a single bundle for '+suffix)
  return content(matches[0]).toString('utf8')
}
let html = readFileSync(new URL('index.html',base),'utf8')
const css = asset('.css')
let js = asset('.js')
for(const name of files){
  const mime = name.endsWith('.png')?'image/png':name.endsWith('.webp')?'image/webp':name.endsWith('.svg')?'image/svg+xml':name.endsWith('.md')?'text/markdown;charset=utf-8':null
  if(!mime)continue
  const uri='data:'+mime+';base64,'+content(name).toString('base64')
  html=html.replaceAll('/assets/'+name,uri)
  js=js.replaceAll('/assets/'+name,uri)
}
html=html.replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>')
         .replace(/<script type="module"[^>]*><\/script>/,()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
if(/\/assets\/|<script[^>]+ src=/.test(html)||!html.includes('<script type="module">'))throw Error('External assets or scripts remain')
writeFileSync(new URL('../campus-offline.html',import.meta.url),html)
console.log('离线地图已写入 campus-offline.html')
