export interface BranchRecord {
  id:string; title:string; hurst:number|null; alpha:number|null;
  lines:number; wordCount?:number; emotion?:string;
}
const colors:Record<string,string>={
  gniew:'#b53b38', bunt:'#c76620', ironia:'#993570', obrzydzenie:'#836236',
  rozpacz:'#704da0', smutek:'#3856a2', melancholia:'#4372a4', tęsknota:'#5386ad',
  rezygnacja:'#308478', strach:'#574565', czułość:'#ad822d', radość:'#bd902f', euforia:'#bd902f',
};
export function treeGeometry(records:BranchRecord[]) {
  const valid=records.filter(p=>Number.isFinite(p.hurst)).sort((a,b)=>(a.emotion??'').localeCompare(b.emotion??'','pl'));
  const maxWords=Math.max(1,...valid.map(p=>p.wordCount??0));
  return valid.map((poem,i)=>{
    const angle=2*Math.PI*i/valid.length-Math.PI/2;
    const radius=14+80*Math.sqrt((poem.wordCount??0)/maxWords);
    const x=radius*Math.cos(angle), y=radius*Math.sin(angle);
    const point=(x:number,y:number)=>x.toFixed(1)+' '+y.toFixed(1);
    let path='M'+point(6*Math.cos(angle),6*Math.sin(angle))+'L'+point(x,y);
    const tips=Math.min(9,3+Math.floor(10*Math.abs(poem.hurst!)));
    for(let k=0;k<tips;k++){
      const direction=angle+.13*(k-(tips-1)/2);
      path+='M'+point(x,y)+'l'+point(.17*radius*Math.cos(direction),.17*radius*Math.sin(direction));
    }
    return {poem,x,y,path,color:colors[poem.emotion??'']??'#77716b'};
  });
}
