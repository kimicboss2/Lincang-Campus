// Floor and bay are zero-based. Count from the connected stair in each wing.
export function className(wing:number,floor:number,bay:number){
  const index=floor*4+(wing===4?bay:3-bay)
  if(wing===4)return '高一'+(index+1)+'班'
  if(wing===1)return index<5?'高一'+(17+index)+'班':'高二'+(index-4)+'班'
  if(wing===2)return index<10?'高二'+(12+index)+'班':'高三'+(32-index)+'班'
  const rank=(3-floor)*4+3-bay
  return '高三'+(rank===1?1:rank===0?2:rank+1)+'班'
}
