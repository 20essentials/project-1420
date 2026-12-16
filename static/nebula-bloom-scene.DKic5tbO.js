import{a as e,n as t}from"./scheduler.8Htqy825.js";import{C as n,S as r,a as i,b as a,c as o,f as s,l as c,n as l,r as u,t as d}from"./main.idrnD4E3.js";import{a as f,c as p,i as m,n as h,o as g,r as _,s as v,t as y}from"./use-scene-state.NlviKU_4.js";var b=e(t(),1),x=(e,t,n)=>{let r=3600,i=new Float32Array(r*3);for(let a=0;a<r;a+=1){let r=Math.random()**.62*t,o=Math.floor(Math.random()*e)*(Math.PI*2/e)+r*1.7+(Math.random()-.5)*.7,s=(Math.random()-.5)*n*(1-r*.4);i[a*3]=Math.cos(o)*r,i[a*3+1]=s,i[a*3+2]=Math.sin(o)*r}let a=new c;return a.setAttribute(`position`,new o(i,3)),a.computeBoundingSphere(),a},S=()=>{let e=new n;return[x(3,1.05,.42),x(5,1.15,.3),x(2,.95,.55)].map(t=>new r(t,e))},C=i(),w=`
uniform float uBreath;
${f}
uniform float uDrift;

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float radius = length(pos.xz);
  float wave = sin(radius * 4.2 - uTime * 0.85) * 0.5 + 0.5;
  vec3 displaced = pos * (1.0 + uBreath * wave * 0.26);
  displaced.y += sin(uTime * 0.55 + pos.x * 2.6) * 0.1 * uDrift;
  displaced.x += sin(uTime * 0.24) * 0.08 * uDrift;
  result.position = displaced;
  ${m}
  result.pointSize = uPointSize * (0.5 + wave * 1.7);
  result.progress = progress;
  return result;
}
`,T=`
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = pow(1.0 - smoothstep(0.04, 0.5, radius), 1.6);
  float distanceToCore = length(vPosition.xz);
  vec3 color = mix(
    vec3(1.0, 0.56, 0.76),
    vec3(0.38, 0.72, 1.0),
    smoothstep(0.12, 0.95, distanceToCore)
  );
  color += vec3(0.18) * (1.0 - smoothstep(0.0, 0.32, distanceToCore));
  return vec4(color, uAlpha * alpha * 0.78);
}
`,E=({models:e,isMobile:t,count:n,size:r,color:i,cycleRef:o,pointer:c,strength:l,scale:f})=>{let p=(0,b.useRef)(null),m=(0,b.useMemo)(()=>({uBreath:1,uDrift:1,..._()}),[]);return u(({clock:t},n)=>{let r=t.elapsedTime,i=Math.floor(r/10),s=i%e.length,u=a.clamp((r%10-7)/3,0,1),d=u**2*(3-2*u);i!==o.current&&(p.current?.setModelA(s),p.current?.setModelB((s+1)%e.length),o.current=i),p.current?.updateProgress(d),p.current?.updateTime(r),g(p.current?.getPointsMesh()??null,c,l,n)}),(0,C.jsx)(`group`,{scale:f,children:(0,C.jsx)(d,{ref:p,models:e,modelA:0,modelB:1,pointsCount:t?Math.round(n*.4):n,pointSize:r,baseColor:new s(i),alpha:.68,uniforms:m,vertexModifier:w,fragmentModifier:T,sizeAttenutation:!0})})},D=({isMobile:e,pointer:t,strength:n})=>{let r=(0,b.useRef)(null),i=(0,b.useRef)(-1),a=(0,b.useMemo)(S,[]);return(0,b.useEffect)(()=>()=>{a.forEach(e=>e.geometry.dispose()),a[0]?.material.dispose()},[a]),u(({clock:e})=>{r.current&&(r.current.rotation.y=e.elapsedTime*.045,r.current.rotation.z=Math.sin(e.elapsedTime*.1)*.12)}),(0,C.jsxs)(`group`,{ref:r,rotation:[.35,0,0],children:[(0,C.jsx)(E,{models:a,isMobile:e,count:14e3,size:.055,color:`#ff8ab0`,cycleRef:i,pointer:t,strength:n,scale:1}),(0,C.jsx)(E,{models:a,isMobile:e,count:6e3,size:.11,color:`#8ab6ff`,cycleRef:i,pointer:t,strength:n,scale:.82})]})},O=({homeUrl:e})=>{let{visible:t,isMobile:n,reducedMotion:r}=y(),{pointer:i,strength:a}=h();return(0,C.jsx)(v,{title:`Nebula Bloom`,index:`09 / 10`,kicker:`Nebula Bloom`,description:`A cloud that breathes and expands under a slow lateral camera drift.`,accent:`#ff8ab0`,homeUrl:e,children:(0,C.jsxs)(l,{camera:{position:[0,0,4.6],fov:44},dpr:[1,1.35],frameloop:t&&!r?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:[(0,C.jsx)(p,{mode:`sway`,reducedMotion:r,pointer:i,strength:a}),(0,C.jsx)(D,{isMobile:n,pointer:i,strength:a})]})})};export{O as NebulaBloomScene};