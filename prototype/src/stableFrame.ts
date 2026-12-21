// Hold a sudden exposure change for a second sample. Allow genuine transitions
// (e.g. night mode) once confirmed. Reject empty compositor frames outright.
export function exposureGuard(){
  let last:number|undefined,candidate:number|undefined
  return (rgba:Uint8ClampedArray)=>{
    let sum=0
    for(let i=0;i<rgba.length;i+=4)sum+=.2126*rgba[i]+.7152*rgba[i+1]+.0722*rgba[i+2]
    const level=sum*4/rgba.length
    if(!Number.isFinite(level)||level<3||level>252){candidate=undefined;return false}
    if(last!==undefined&&Math.abs(last-level)>47&&
       (candidate===undefined||Math.abs(candidate-level)>22)){
      candidate=level
      return false
    }
    last=level
    candidate=undefined
    return true
  }
}

// Keep the visible canvas separate from WebGL. No clears or dimension changes
// on the displayed surface until a complete, valid replacement frame is ready.
export function stableFrame(output:HTMLCanvasElement){
  const probe=document.createElement('canvas')
  probe.width=probe.height=8
  const read=probe.getContext('2d',{willReadFrequently:true})
  if(!read)return
  const dest=output.getContext('2d',{alpha:false})
  if(!dest)return
  const accept=exposureGuard()
  return (source:HTMLCanvasElement)=>{
    read.drawImage(source,0,0,8,8)
    if(!accept(read.getImageData(0,0,8,8).data))return false
    if(output.width!==source.width)output.width=source.width
    if(output.height!==source.height)output.height=source.height
    dest.drawImage(source,0,0)
    return true
  }
}
