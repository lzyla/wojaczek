export interface BranchRecord {
  id:string; title:string; hurst:number|null; alpha:number|null;
  lines:number; wordCount?:number; emotion?:string;
}
const colors:Record<string,string>={
  gniew:'#ff8069', bunt:'#ffab61', ironia:'#e598cd', obrzydzenie:'#d4ad77',
  rozpacz:'#b49cec', smutek:'#849ed9', melancholia:'#86c8dd', tęsknota:'#98d5d4',
  rezygnacja:'#77c8ae', strach:'#b4a1bf', czułość:'#ebc573', radość:'#f4d184', euforia:'#f0b655',
};
export function treeGeometry(records:BranchRecord[]) {
  const valid=records.filter(p=>Number.isFinite(p.hurst)).sort((a,b)=>(a.emotion??'').localeCompare(b.emotion??'','pl'));
  const maxWords=Math.max(1,...valid.map(p=>p.wordCount??0));
  return valid.map((poem,i)=>{
    const angle=2*Math.PI*i/valid.length-Math.PI/2;
    const radius=18+70*Math.sqrt((poem.wordCount??0)/maxWords);
    const point=(r:number,a:number)=>[r*Math.cos(a),r*Math.sin(a)];
    const xy=(v:number[])=>v.map(n=>n.toFixed(2)).join(' ');
    const [x,y]=point(radius,angle);
    const stem=[point(4,angle-.7),point(radius*.37,angle-.8),point(radius*.65,angle+.18),[x,y]];
    let path='M'+xy(stem[0])+'C'+stem.slice(1).map(xy).join(' ');
    const forks:{x:number;y:number;tx:number;ty:number}[]=[];
    const pairs=Math.min(6,1+Math.floor(4*Math.abs(poem.hurst!)));
    for(let k=0;k<pairs;k++){
      const r=radius*(.69+.31*(k+1)/pairs);
      const [startX,startY]=point(r,angle+.065*(1-k/pairs));
      for(const side of [-1,1]){
        const [dx,dy]=point(radius*(.15-.065*k/pairs),angle+side*(.57+.25*k/pairs));
        forks.push({x:startX,y:startY,tx:startX+dx,ty:startY+dy});
        path+='M'+xy([startX,startY])+'l'+xy([dx,dy]);
      }
    }
    return {poem,x,y,stem,forks,path,color:colors[poem.emotion??'']??'#c2b9ae'};
  });
}
