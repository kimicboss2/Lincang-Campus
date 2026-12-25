// node --experimental-strip-types unreal/tools/check-rooms.mjs <generated rooms.json>
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {className} from '../../prototype/src/classes.ts'

const rooms=JSON.parse(readFileSync(process.argv[2],'utf8'))
const plaza=readFileSync(new URL('../Source/Lincang/Plaza.inl',import.meta.url),'utf8')
const blocks=[...plaza.matchAll(/Place\(Cube, (-?\d+), (-?\d+), 750, (\d+), (\d+), 1500, 0xd6d4c8, true\);/g)]
assert.equal(blocks.length,6)
assert.equal(Object.keys(rooms).length,64)
assert.equal(new Set(Object.values(rooms).map(r=>r.label)).size,64)
let doors=0
for(let wing=1;wing<=4;wing++){
  const [x,y,d,w]=blocks[wing-1].slice(1).map(Number)
  for(let f=0;f<4;f++) for(let bay=0;bay<4;bay++){
    const key=[wing,f+1,bay+1].join('-')
    const {origin:[cx,cy,z],label}=rooms[key]
    assert.equal(label,className(wing,f,bay),key)
    assert.equal(z,30+360*f,key)
    assert.equal(cx-587.5,x-d/2,key)
    assert.ok(cx+587.5<=x+d/2,key)
    assert.ok(Math.abs(cy-y)+640<=w/2,key)
    for(const sign of [-1,1]){
      const door=cy+sign*430
      for(let j=-5;j<=5;j++){
        const column=y+j*(w-48)/10
        assert.ok(Math.abs(door-column)>42+24,key+' door vs column')
      }
      doors++
    }
  }
}
console.log('64 unique class names match the web roster, '+doors+' door centres clear the gallery columns.')
