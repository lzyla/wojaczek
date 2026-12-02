const stops=[[36,49,61],[68,102,105],[160,180,158],[244,232,206]];
export function matrixColor(relative:number):number[] {
  if(!Number.isFinite(relative))return [142,142,142,255];
  const level=3*Math.min(1,Math.max(0,relative));
  const low=Math.min(2,Math.floor(level));
  return [...stops[low].map((c,k)=>c+(stops[low+1][k]-c)*(level-low)),255];
}
