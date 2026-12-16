import{a as e,n as t}from"./scheduler.8Htqy825.js";import{C as n,S as r,a as i,b as a,c as o,f as s,l as c,n as l,r as u,t as d}from"./main.idrnD4E3.js";import{a as f,c as p,i as m,n as h,o as g,r as _,s as v,t as y}from"./use-scene-state.NlviKU_4.js";var b=e(t(),1),x=(e,t,n)=>{let r=e*t,i=new Float32Array(r*3),a=new Float32Array(r*2),s=[];for(let r=0;r<t;r+=1)for(let o=0;o<e;o+=1){let s=r*e+o,c=o/(e-1),l=r/(t-1);i[s*3]=(c-.5)*3.2,i[s*3+1]=(l-.5)*3.2,i[s*3+2]=Math.sin(c*Math.PI*2)*n*Math.cos(l*Math.PI),a[s*2]=c,a[s*2+1]=l}for(let n=0;n<t-1;n+=1)for(let t=0;t<e-1;t+=1){let r=n*e+t;s.push(r,r+1,r+e),s.push(r+1,r+e+1,r+e)}let l=new c;return l.setAttribute(`position`,new o(i,3)),l.setAttribute(`aCoord`,new o(a,2)),l.setIndex(s),l.computeBoundingSphere(),l},S=e=>{let t=Math.ceil(Math.sqrt(e)),i=Math.ceil(e/t),a=new n,o=[x(t,i,.1),x(t,i,.28),x(t,i,.5)];return{models:o.map(e=>new r(e,a)),coords:o[0].getAttribute(`aCoord`).array}},C=i(),w=`
attribute vec2 aCoord;
uniform float uWarp;
${f}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float u = aCoord.x;
  float v = aCoord.y;
  float wave = sin(u * 9.0 + uTime * 1.3) * cos(v * 7.0 - uTime * 0.8) * 0.16;
  float ridge = sin((u + v) * 14.0 - uTime * 1.8) * 0.05;
  float angle = u * 6.28318530718;
  float depth = fract(v + uTime * 0.055) * 6.0 - 3.0;
  float tunnelRadius = 1.15 + (wave + ridge) * uWarp;
  vec3 tunnel = vec3(cos(angle) * tunnelRadius, sin(angle) * tunnelRadius, depth);
  result.position = tunnel;
  ${m}
  result.pointSize = uPointSize * (0.5 + (1.0 - abs(depth) / 3.0) * 1.9);
  result.progress = progress;
  return result;
}
`,T=`
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float angle = atan(vPosition.y, vPosition.x) / 6.28318530718 + 0.5;
  float hue = fract(angle * 0.8 + vPosition.z * 0.08 + uTime * 0.02);
  vec3 color = mix(vec3(0.42, 1.0, 0.58), vec3(0.4, 0.68, 1.0), hue);
  float glow = 1.0 - abs(vPosition.z) / 3.0;
  return vec4(color * (0.7 + glow * 0.65), uAlpha * alpha * (0.6 + glow * 0.4));
}
`,E=({isMobile:e,pointer:t,strength:n})=>{let r=(0,b.useRef)(null),i=(0,b.useRef)(null),o=(0,b.useRef)(-1),c=e?7200:21e3,{models:l,coords:f}=(0,b.useMemo)(()=>S(c),[c]),p=(0,b.useMemo)(()=>[{attach:`attributes-aCoord`,array:f,itemSize:2}],[f]),m=(0,b.useMemo)(_,[]);return(0,b.useEffect)(()=>()=>{l.forEach(e=>e.geometry.dispose()),l[0]?.material.dispose()},[l]),u(({clock:e},s)=>{let c=e.elapsedTime,u=Math.floor(c/12)%l.length,d=a.clamp((c%12-9)/3,0,1),f=d**2*(3-2*d);u!==o.current&&(r.current?.setModelA(u),r.current?.setModelB((u+1)%l.length),o.current=u),r.current?.updateProgress(f),r.current?.updateTime(c),g(r.current?.getPointsMesh()??null,t,n,s),i.current&&(i.current.rotation.z=c*.03)}),(0,C.jsx)(`group`,{ref:i,children:(0,C.jsx)(d,{ref:r,models:l,modelA:0,modelB:1,pointsCount:c,pointSize:.055,baseColor:new s(`#aaffb8`),alpha:.82,uniforms:m,vertexModifier:w,fragmentModifier:T,attributes:p,organizedParticleIndexes:[0,1,2],sizeAttenutation:!0})})},D=({homeUrl:e})=>{let{visible:t,isMobile:n,reducedMotion:r}=y(),{pointer:i,strength:a}=h();return(0,C.jsx)(v,{title:`Kinetic Grid`,index:`10 / 10`,kicker:`Kinetic Grid`,description:`A rippling mesh folds into a tunnel and the camera travels through it.`,accent:`#8affb0`,homeUrl:e,children:(0,C.jsxs)(l,{camera:{position:[0,0,4.4],fov:46},dpr:[1,1.35],frameloop:t&&!r?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:[(0,C.jsx)(p,{mode:`fly`,reducedMotion:r,pointer:i,strength:a}),(0,C.jsx)(E,{isMobile:n,pointer:i,strength:a})]})})};export{D as KineticGridScene};