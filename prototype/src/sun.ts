import * as T from 'three'

// Brightest texel of the 2K source HDR. North faces down the negative Z axis.
// Kept separate from the panorama loader so headless regression bundles do not
// pull the image asset into scenarios that only need the light direction.
const sunU=1218.5/2048, northU=.9
const azimuth=(sunU-northU)*2*Math.PI
const elevation=(512-239.5)*Math.PI/1024
export const daylight=new T.Vector3(Math.sin(azimuth),Math.tan(elevation),-Math.cos(azimuth)).setLength(500)
