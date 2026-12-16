import{a as e,n as t}from"./scheduler.8Htqy825.js";import{a as n,b as r,f as i,n as a,r as o,t as s}from"./main.idrnD4E3.js";import{a as c,c as l,i as u,n as d,o as f,r as p,s as m,t as h}from"./use-scene-state.NlviKU_4.js";import{t as g}from"./morph-models.DO8dnk-6.js";var _=e(t(),1),v=n(),y=`
uniform float uOrbit;
${c}
uniform float uPulse;

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float band = floor((pos.y + 1.0) * 2.5);
  float radius = 0.6 + band * 0.17;
  float angle = atan(pos.z, pos.x) + uTime * (0.18 + band * 0.1) * uOrbit;
  vec3 ring = vec3(
    cos(angle) * radius,
    pos.y * 0.68 + sin(uTime * 0.6 + band) * 0.07,
    sin(angle) * radius
  );
  result.position = mix(pos, ring, 0.78 * uPulse);
  ${u}
  result.pointSize = uPointSize * (0.55 + fract(band * 0.41) * 1.9);
  result.progress = progress;
  return result;
}
`,b=`
vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float band = fract(vPosition.y * 0.55 + 1.0);
  vec3 cool = vec3(0.22, 0.92, 0.82);
  vec3 warm = vec3(0.72, 0.5, 1.0);
  vec3 color = mix(cool, warm, band);
  float light = 0.62 + (1.0 - abs(vPosition.y)) * 0.6;
  return vec4(color * light, uAlpha * alpha);
}
`,x=({isMobile:e,reducedMotion:t,pointer:n,strength:a})=>{let c=(0,_.useRef)(null),l=(0,_.useRef)(null),u=(0,_.useRef)(null),d=(0,_.useRef)(null),m=(0,_.useRef)(-1),h=(0,_.useMemo)(g,[]),x=(0,_.useMemo)(()=>({uOrbit:1,uPulse:1,...p()}),[]),S=(0,_.useMemo)(()=>({uOrbit:-.72,uPulse:1,...p()}),[]);return(0,_.useEffect)(()=>()=>{h.forEach(e=>e.geometry.dispose()),h[0]?.material.dispose()},[h]),o(({clock:e},i)=>{let o=e.elapsedTime,s=Math.floor(o/9)%4,p=r.clamp((o%9-6)/3,0,1),h=p**2*(3-2*p);s!==m.current&&(c.current?.setModelA(s),c.current?.setModelB((s+1)%4),l.current?.setModelA(s),l.current?.setModelB((s+1)%4),m.current=s),c.current?.updateProgress(h),l.current?.updateProgress(h),c.current?.updateTime(o),l.current?.updateTime(o),f(c.current?.getPointsMesh()??null,n,a,i),f(l.current?.getPointsMesh()??null,n,a,i),t||(u.current&&(u.current.rotation.y=o*.06),d.current&&(d.current.rotation.y=-o*.11))}),(0,v.jsxs)(v.Fragment,{children:[(0,v.jsx)(`group`,{ref:u,children:(0,v.jsx)(s,{ref:c,models:h,modelA:0,modelB:1,pointsCount:e?6500:18e3,pointSize:.075,baseColor:new i(`#8affe0`),alpha:.88,uniforms:x,vertexModifier:y,fragmentModifier:b,sizeAttenutation:!0})}),(0,v.jsx)(`group`,{ref:d,scale:1.32,children:(0,v.jsx)(s,{ref:l,models:h,modelA:0,modelB:1,pointsCount:e?3500:9e3,pointSize:.028,baseColor:new i(`#b48cff`),alpha:.46,uniforms:S,vertexModifier:y,fragmentModifier:b,sizeAttenutation:!0})})]})},S=({homeUrl:e})=>{let{visible:t,isMobile:n,reducedMotion:r}=h(),{pointer:i,strength:o}=d();return(0,v.jsx)(m,{title:`Orbital`,index:`06 / 10`,kicker:`Particle Orbit`,description:`Rings turning at different speeds as the camera drifts in and out.`,accent:`#5ce6d2`,homeUrl:e,children:(0,v.jsxs)(a,{camera:{position:[0,0,4.4],fov:40},dpr:[1,1.35],frameloop:t&&!r?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:[(0,v.jsx)(l,{mode:`dolly`,reducedMotion:r,pointer:i,strength:o}),(0,v.jsx)(x,{isMobile:n,reducedMotion:r,pointer:i,strength:o})]})})};export{S as ParticleOrbitScene};