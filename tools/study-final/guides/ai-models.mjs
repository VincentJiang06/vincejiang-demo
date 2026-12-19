// These also run in the standalone reader. Data, labels and tie handling
// follow the adjacent worked examples.
export function aiModels(){
  function prevalence(base){
    const tp=90*base, fn=10*base, fp=10*(100-base), tn=90*(100-base);
    return {tp,fn,fp,tn,precision:tp/(tp+fp)};
  }
  function residuals(w,b){
    const y=[1,2,6], fitted=y.map((_,x)=>w*x+b), e=y.map((v,x)=>v-fitted[x]);
    const rss=e.reduce((sum,r)=>sum+r*r,0), offset=e.reduce((sum,r)=>sum+r,0), tilt=e[1]+2*e[2];
    return {y,fitted,e,rss,offset,tilt};
  }
  function descent(rate){
    const factor=1-rate;
    const steps=Array.from({length:9},(_,i)=>{
      const error=3*factor**i;
      return {w:2+error,loss:error**2/2,error};
    });
    return {steps,factor};
  }
  // For disjoint planar convex hulls, a closest pair can be chosen on a
  // vertex and an opposite edge. Try all such pairs, including point hulls,
  // and accept one only when its two parallel supports bound both classes.
  function separator(pos,neg){
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
    for(const sign of [1,-1]){
      const points=sign>0?pos:neg, edges=sign>0?neg:pos;
      for(const p of points)for(const [i,a] of edges.entries())for(const b of edges.slice(i)){
        const d=sub(b,a);
        const t=Math.max(0,Math.min(1,dot(sub(p,a),d)/(dot(d,d)||1)));
        const q=a.map((x,j)=>x+t*d[j]);
        const [plus,minus]=sign>0?[p,q]:[q,p];
        const gap=sub(plus,minus), norm=dot(gap,gap);
        if(norm<1e-12)continue;
        const w=gap.map(x=>2*x/norm), bias=1-dot(w,plus);
        if(pos.every(x=>dot(w,x)+bias>=1-1e-8)&&neg.every(x=>dot(w,x)+bias<=-1+1e-8))
          return {plus,minus,w,bias,width:Math.sqrt(norm)};
      }
    }
    return null;
  }
  function margin(u,label){
    const v=(u-1)**2,f=v-u,s=label*f;
    const pos=[[0,1],[3,4],[4,9]], neg=[[1,0]];
    (label===1?pos:neg).push([u,v]);
    const conflict=label===1?u===1:[0,3,4].includes(u);
    return {v,f,s,conflict,pos,neg,plane:separator(pos,neg)};
  }
  function linkage(kind,split,cut){
    const p={A:0,B:2,C:5,D:9};
    let groups=Object.keys(p), forest=groups.slice();
    const history=[];
    while(groups.length>1){
      const candidates=[];
      for(const [i,a] of groups.entries())for(const b of groups.slice(i+1)){
        const distances=[...a].flatMap(u=>[...b].map(v=>Math.abs(p[u]-p[v])));
        const h=kind===1?Math.min(...distances):kind===2?Math.max(...distances):
          distances.reduce((x,y)=>x+y,0)/distances.length;
        candidates.push({a,b,h});
      }
      const min=Math.min(...candidates.map(t=>t.h)), tied=candidates.filter(t=>t.h===min);
      const {a,b,h}=tied[split?tied.length-1:0];
      groups=groups.filter(t=>t!==a&&t!==b).concat(a+b).sort();
      history.push({a,b,h,tie:tied.length>1});
      if(h<=cut)forest=groups.slice();
    }
    return {history,forest};
  }
  function residual(w,skip){
    const input=2, z=w*input+1, slope=+(z>0);
    const a=Math.max(0,z), sum1=1+skip*input, sum2=a-skip;
    const output=sum1+sum2, loss=(output-2)**2/2;
    return {z,a,sum1,sum2,output,loss,slope,grad:(output-2)*slope*input};
  }
  function convolution(center,space){
    const idx=[center-space,center,center+space];
    const terms=idx.map((i,k)=>(1+i)*2**k);
    return {idx,terms,out:terms.reduce((a,b)=>a+b,0)};
  }
  function attention(q,mask){
    const z=[-q,q,0], visible=mask?2:3;
    const max=Math.max(...z.slice(0,visible));
    const ex=z.map((s,i)=>i<visible?Math.exp(s-max):0);
    const weights=ex.map(v=>v/ex.reduce((a,b)=>a+b,0)),values=[0,4,10];
    const o=values.reduce((sum,v,i)=>sum+v*weights[i],0);
    const derivative=weights[1]*(4-o)+weights[0]*o;
    return {z,weights,o,derivative};
  }
  function ucs(throughC){
    const edges={S:[['A',7],['B',2],['G',15]],A:[['G',6]],B:[['A',1],['C',2]],C:[['G',throughC]]};
    const best={S:0}, queue=[{path:'S',cost:0}], trace=[];
    while(queue.length){
      const {path,cost}=queue.shift(), u=path.slice(-1), stale=cost!==best[u];
      if(!stale)for(const [v,d] of edges[u]||[]){
        const newCost=cost+d;
        if(best[v]===undefined||newCost<best[v]){
          best[v]=newCost;
          queue.push({path:path+v,cost:newCost});
        }
      }
      queue.sort((a,b)=>a.cost-b.cost);
      trace.push({u,path,cost,stale,front:queue.map(t=>t.path.slice(-1)+'('+t.cost+')')});
      if(u==='G'&&!stale)return {trace,path,cost};
    }
  }
  function astar(h){
    const viaA=2+h<=6, count=viaA?4:6;
    return {viaA,count,front:2+h,admissible:h<=2};
  }
  function froc(threshold,suppress){
    const scores=[95,90,85,70,60,55], objects=['a','c','a','','b',''];
    const seen=new Set(), curve=[[0,0]], statuses=[];
    let tp=0,fp=0,retained=0;
    for(const [i,object] of objects.entries()){
      const duplicate=object&&seen.has(object);
      if(duplicate&&suppress){statuses.push('去重');continue}
      if(object&&!duplicate)seen.add(object);
      const point=[++retained-seen.size,seen.size];
      curve.push(point);
      if(scores[i]<threshold){statuses.push('未保留');continue}
      [fp,tp]=point;
      statuses.push(duplicate?'重复':object?'命中 '+object:'背景');
    }
    return {scores,tp,fp,statuses,curve,precision:tp+fp?tp/(tp+fp):null};
  }
  function gradcam(k,site){
    const weights=[(1+k)/2,2];
    const map=[Math.max(0,weights[0]*2+6),Math.max(0,weights[0]*4+2)];
    const parts=[8,k*4+2], score=parts[0]+parts[1];
    return {weights,map,parts,score,occluded:score-parts[site]};
  }
  function transform(angle,x,y){
    const [c,s]=({0:[1,0],90:[0,1],180:[-1,0],270:[0,-1]})[angle];
    const delta=[c*x-s*y,s*x+c*y], point=[delta[0]+3,delta[1]+4];
    return {c,s,delta,point};
  }
  return {prevalence,residuals,descent,margin,linkage,residual,convolution,attention,ucs,astar,froc,gradcam,transform};
}
