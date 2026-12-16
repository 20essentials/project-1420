import{a as e,n as t}from"./scheduler.8Htqy825.js";import{N as n,a as r,b as i,f as a,n as o,r as s,t as c}from"./main.idrnD4E3.js";import{a as l,c as u,i as d,n as f,o as p,r as m,s as h,t as g}from"./use-scene-state.NlviKU_4.js";import{t as _}from"./morph-models.DO8dnk-6.js";var v=e(t(),1),y=r(),b=`
uniform vec3 uShift;
${l}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float facet = sin(pos.y * 3.2 + uTime * 0.7) * 0.5 + 0.5;
  float ripple = sin(pos.z * 4.0 - uTime * 0.5) * 0.5 + 0.5;
  vec3 displaced = pos + uShift * facet;
  displaced += vec3(
    sin(uTime * 0.4 + pos.z * 2.0) * 0.035 * ripple,
    cos(uTime * 0.33 + pos.x * 2.4) * 0.03,
    sin(uTime * 0.27 + pos.y * 2.0) * 0.035
  );
  result.position = displaced;
  ${d}
  result.pointSize = uPointSize * (0.65 + facet * 1.35);
  result.progress = progress;
  return result;
}
`,x=`
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.12, 0.5, radius);
  float facet = step(0.5, fract(vPosition.x * 2.0 + vPosition.y * 3.0 + uTime * 0.08));
  vec3 color = mix(uColor * 0.62, uColor * 1.15, facet);
  return vec4(color, uAlpha * alpha * 0.72);
}
`,S=[{color:`#ff4d7d`,shift:new n(.14,.04,-.06)},{color:`#5ce6ff`,shift:new n(-.12,-.05,.08)},{color:`#ffe066`,shift:new n(.03,.13,-.1)}],C=({layer:e,models:t,isMobile:n,cycleRef:r,pointer:o,strength:l})=>{let u=(0,v.useRef)(null),d=(0,v.useMemo)(()=>({uShift:e.shift.clone(),...m()}),[e.shift]);return s(({clock:e},n)=>{let a=e.elapsedTime,s=Math.floor(a/7),c=s%t.length,d=i.clamp((a%7-4.5)/2.5,0,1),f=d**2*(3-2*d);s!==r.current&&(u.current?.setModelA(c),u.current?.setModelB((c+1)%t.length),r.current=s),u.current?.updateProgress(f),u.current?.updateTime(a),p(u.current?.getPointsMesh()??null,o,l,n)}),(0,y.jsx)(c,{ref:u,models:t,modelA:0,modelB:1,pointsCount:n?4200:11e3,pointSize:.052,baseColor:new a(e.color),alpha:.78,uniforms:d,vertexModifier:b,fragmentModifier:x,sizeAttenutation:!0})},w=({isMobile:e,pointer:t,strength:n})=>{let r=(0,v.useRef)(null),i=(0,v.useRef)(-1),a=(0,v.useMemo)(_,[]);return(0,v.useEffect)(()=>()=>{a.forEach(e=>e.geometry.dispose()),a[0]?.material.dispose()},[a]),s(({clock:e})=>{r.current&&(r.current.rotation.y=e.elapsedTime*.09,r.current.rotation.x=Math.sin(e.elapsedTime*.16)*.12)}),(0,y.jsx)(`group`,{ref:r,children:S.map(r=>(0,y.jsx)(C,{layer:r,models:a,isMobile:e,cycleRef:i,pointer:t,strength:n},r.color))})},T=({homeUrl:e})=>{let{visible:t,isMobile:n,reducedMotion:r}=g(),{pointer:i,strength:a}=f();return(0,y.jsx)(h,{title:`Prism Drift`,index:`07 / 10`,kicker:`Prism Drift`,description:`Three colour channels separate and recombine as the camera rolls.`,accent:`#ff6f9c`,homeUrl:e,children:(0,y.jsxs)(o,{camera:{position:[0,0,4.2],fov:42},dpr:[1,1.35],frameloop:t&&!r?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:[(0,y.jsx)(u,{mode:`roll`,reducedMotion:r,pointer:i,strength:a}),(0,y.jsx)(w,{isMobile:n,pointer:i,strength:a})]})})};export{T as PrismDriftScene};