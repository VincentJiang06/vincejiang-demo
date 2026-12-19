// Compact SVGs in the live examples. All geometry comes from numeric model
// outputs. Each picture has a text equivalent in the adjacent result.
const plots=(()=>{
  const ink=(tone,kind='ink')=>'var(--s-fig-'+tone+'-'+kind+')';
  const text=(x,y,label,tone='quiet',anchor='middle',size=14)=>
    `<text x="${x}" y="${y+size*.34}" fill="${ink(tone)}" font-size="${size}" font-weight="560" text-anchor="${anchor}">${label}</text>`;
  const path=(points,tone='quiet',width=1.5,dash=false)=>
    `<path d="M${points.map(p=>p.join(' ')).join('L')}" stroke="${ink(tone,'line')}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash?' stroke-dasharray="4 4"':''} fill="none"/>`;
  const dot=([x,y],r,tone,solid=false)=>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink(tone,solid?'line':'fill')}" stroke="${ink(tone,'line')}" stroke-width="1.7"/>`;
  const svg=(title,body,h=220)=>`<svg class="labGraph" role="img" aria-label="${title}" viewBox="0 0 378 ${h}"><title>${title}</title>${body}</svg>`;
  const line=(a,b,...style)=>path([a,b],...style);
  const arrow=([x,y],[u,v],tone,cut=0,weight=2)=>{
    const d=Math.hypot(u-x,v-y);
    if(!d)return '';
    const a=(u-x)/d,b=(v-y)/d;
    const end=[u-cut*a,v-cut*b];
    const tip=s=>[end[0]-6*a+s*3*b,end[1]-6*b-s*3*a];
    return line([x+cut*a,y+cut*b],end,tone,weight)+path([tip(1),end,tip(-1)],tone,weight);
  };
  function regression({y,fitted}){
    const at=(x,v)=>[46+x*145,175-v*14];
    let s=line([39,175],[360,175])+line([46,201],[46,10]);
    for(const v of [0,3,6,9,11])s+=text(27,at(0,v)[1],v);
    s+=line(at(0,fitted[0]),at(2,fitted[2]),'focus',2.5);
    for(const x of [0,1,2]){
      const a=at(x,y[x]),b=at(x,fitted[x]);
      s+=line(a,b,'trial',3)+dot(b,5,'focus')+dot(a,3.3,'input',true)+text(a[0],206,'x = '+x);
    }
    return svg('蓝点是观测值，绿色是拟合直线，竖段长表示残差绝对值',s);
  }
  function descent({steps}){
    const scale=Math.ceil(Math.max(...steps.map(v=>Math.abs(v.error))));
    const p=steps.map(({error},t)=>[47+t*38,100-79*error/scale]);
    let s=line([47,12],[47,181])+line([47,100],[363,100])+text(25,100,'0')+
      text(25,21,scale)+text(25,179,'−'+scale);
    s+=path(p,'focus',2.5);
    p.forEach(([x,y],t)=>{s+=dot([x,y],4.1,y>100?'trial':'focus',true)+text(x,203,t)});
    return svg('从初值到第八步，参数减最优点所得的有符号误差',s);
  }
  function margin({plane,pos,neg,v},u){
    const at=([a,b])=>[32+24*a,238-24*b];
    let s=line([22,238],[172,238])+line([32,249],[32,8])+text(182,238,'u')+text(53,12,'v');
    for(const i of [1,3,5,7,9])s+=text(15,at([0,i])[1],i);
    for(const i of [0,1,2,3,4])s+=text(at([i,0])[0],259,i);
    for(const [list,tone] of [[pos,'link'],[neg,'trial']]){
      const ps=list.slice().sort((a,b)=>a[0]-b[0]).map(at);
      if(ps.length>1)s+=path(ps.concat([ps[0]]),tone,1.4,true);
    }
    if(plane){
      const {w:[a,b],bias,plus,minus}=plane;
      for(const target of [0,-1,1]){
        const y=x=>(target-bias-a*x)/b;
        const points=[[0,y(0)],[5.4,y(5.4)]];
        if(a)for(const v of [-.32,9.4])points.push([(target-bias-b*v)/a,v]);
        const visible=points.filter(([u,v])=>u>=0&&u<=5.4&&v>=-.32&&v<=9.4)
          .sort((a,b)=>a[0]-b[0]);
        if(visible.length>1)s+=line(at(visible[0]),at(visible.at(-1)),'focus',target?1:2.8,!!target);
      }
      s+=line(at(plus),at(minus),'focus',3);
    }
    for(const p of pos)s+=dot(at(p),4.4,'link');
    for(const p of neg)s+=dot(at(p),4.4,'trial');
    if(plane)for(const end of [plane.plus,plane.minus])s+=dot(at(end),2.7,'focus',true);
    s+=dot([219,43],4,'link')+text(236,43,'正类','link','start')+
      dot([219,76],4,'trial')+text(236,76,'负类','trial','start')+
      text(236,109,'新增样本','input','start');
    for(const p of [at([u,v]),[219,109]])s+=`<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="none" stroke="${ink('input')}" stroke-width="1.8"/>`;
    if(plane){
      s+=line([208,151],[231,151],'focus',2.8)+text(239,151,'新决策线','focus','start')+
        line([208,184],[231,184],'focus',1.6,true)+text(239,184,'支撑线','focus','start')+
        text(204,225,'总宽 '+fmt(plane.width),'focus','start',16);
    }else s+=text(205,166,'两类凸包相交','trial','start')+text(205,199,'没有硬间隔解','trial','start');
    return svg('新样本用外圈标出，分离时显示最大间隔边界及一对最近点',s,277);
  }
  function linkage({history},cut){
    const y=h=>184-16.5*h, points={A:[72,184],B:[160,184],C:[248,184],D:[336,184]};
    let s=line([35,16],[35,184]);
    for(const h of [0,2,4,6,8,10])s+=text(18,y(h),h)+line([35,y(h)],[363,y(h)],'quiet',.5,true);
    for(const [name,[x]] of Object.entries(points))s+=text(x,203,name);
    for(const {a,b,h} of history){
      const [x,v]=points[a],[u,w]=points[b],level=y(h),tone=h<=cut?'focus':'input';
      points[a+b]=[(x+u)/2,level];
      s+=path([[x,v],[x,level],[u,level],[u,w]],tone,2.5)+dot(points[a+b],3.3,tone,true);
    }
    s+=line([36,y(cut)],[363,y(cut)],'trial',2,true);
    return svg('橙色虚线是切树高度。绿色表示已完成的合并',s);
  }
  function frontier(last,path){
    const nodes={S:[26,42],A:[180,110],B:[77,194],C:[282,194],G:[350,42]};
    let s='';
    for(const [a,b,d] of [['S','G',15],['S','A',7],['S','B',2],['B','A',1],['B','C',2],['A','G',6],['C','G',last]]){
      const p=nodes[a],q=nodes[b],hot=path.includes(a+b),tone=hot?'focus':'quiet';
      const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;
      s+=arrow(p,q,tone,18,hot?3:1.4)+text(x+(a==='S'&&b==='B'?-19:a==='C'?21:0),y-13,d,tone);
    }
    for(const [name,p] of Object.entries(nodes)){
      const tone=path.includes(name)?'focus':'input';
      s+=dot(p,16,tone)+text(...p,name,tone);
    }
    return svg('从 S 到 G 的有向图，绿色是实际返回的最短路线',s);
  }
  function froc({curve,tp,fp}){
    const at=([u,v])=>[54+88*u,178-45*v];
    let s=line([54,29],[54,178])+line([54,178],[350,178])+text(54,14,'召回率','quiet','start')+text(193,227,'误报数 / 图像数');
    for(const [i,t] of ['0','1/3','2/3','1'].entries()){
      const [x,y]=at([i,i]);
      s+=text(x,201,t)+text(30,y,t)+line([54,y],[342,y],'quiet',.7,true);
    }
    s+=path(curve.map(at),'link',2.3);
    for(const p of curve)s+=dot(at(p),3.8,'link');
    s+=dot(at([fp,tp]),7,'focus',true);
    return svg('各阈值对应的误报与召回率，绿色点代表当前工作点',s,246);
  }
  function axes({c,s,point},x){
    const p=(x,y)=>[95+29*x,216-29*y], origin=p(3,4), elbow=p(3+x*c,4+x*s);
    let parts='';
    for(let i=0;i<=6;i++)parts+=line(p(i,0),p(i,7),'quiet',.6,true);
    for(let j=0;j<=7;j++)parts+=line(p(0,j),p(6,j),'quiet',.6,true);
    parts+=arrow(p(0,0),p(6.8,0),'input')+arrow(p(0,0),p(0,7.2),'input')+
      text(75,216,'B','input')+text(307,216,'x','input')+text(76,12,'y','input');
    for(const [a,b,t] of [[c,s,'xC'],[-s,c,'yC']]){
      parts+=arrow(origin,p(3+2.5*a,4+2.5*b),'link',0,1.8)+
        text(...p(3+3.56*a,4+2.87*b),t,'link');
    }
    parts+=arrow(origin,elbow,'focus',0,3.5)+arrow(elbow,p(...point),'focus',0,3.5)+
      dot(origin,4,'link')+dot(p(...point),5,'focus',true);
    return svg('相机原点固定在基座坐标 (3,4)，沿两根相机轴走向绿色目标点',parts,237);
  }
  return {regression,descent,margin,linkage,frontier,froc,axes};
})();
