(function(root){
  const colours=[[0,0,0],[255,255,255],[255,0,0],[0,255,0],[0,0,255],[255,255,0],[255,0,255],[0,255,255]];
  const names=['black','white','red','green','blue','yellow','magenta','cyan'];
  function pattern(classes){if(![2,4,8].includes(classes)) throw Error('Unsupported palette'); return Array.from({length:64},(_,i)=>i<classes?i:(i*7+Math.floor(i/8)*3)%classes);}
  function classify(sample,refs){
    const distances=refs.map((p,i)=>({i,d:Math.sqrt(p.reduce((s,x,k)=>s+(x-sample[k])**2,0))})).sort((a,b)=>a.d-b.d);
    return distances[0].d>150 || distances[1].d-distances[0].d<25 ? null : distances[0].i;
  }
  function evaluate(samples,classes){
    if(samples.length!==64 || samples.some(s=>s.length!==3 || s.some(v=>!Number.isFinite(v)||v<0||v>255))) throw Error('Expected 64 RGB samples');
    const expected=pattern(classes), refs=samples.slice(0,classes), matrix=Array.from({length:classes},()=>Array(classes+1).fill(0));
    let wrong=0,rejected=0; for(let i=classes;i<64;i++){const got=classify(samples[i],refs); matrix[expected[i]][got===null?classes:got]++; if(got===null)rejected++; else if(got!==expected[i])wrong++;}
    return {matrix,wrong,rejected,exact:wrong===0&&rejected===0,tested:64-classes};
  }
  const api={colours,names,pattern,classify,evaluate}; if(typeof module!=='undefined')module.exports=api; root.ColourLab=api;
})(globalThis);
