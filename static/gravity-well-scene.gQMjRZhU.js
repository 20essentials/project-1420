import{a as e,n as t}from"./scheduler.8Htqy825.js";import{a as n,b as r,f as i,n as a,r as o,t as s}from"./main.idrnD4E3.js";import{a as c,c as l,i as u,n as d,o as f,r as p,s as m,t as h}from"./use-scene-state.NlviKU_4.js";import{t as g}from"./morph-models.DO8dnk-6.js";var _=e(t(),1),v=n(),y=`
uniform float uPull;
${c}

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  float radius = length(pos.xz);
  float angle = atan(pos.z, pos.x) + uTime * (0.55 / (radius + 0.28));
  float gravity = 1.0 - smoothstep(0.0, 1.15, radius);
  float collapse = mix(1.0, 0.22, gravity * (0.6 + 0.4 * sin(uTime * 0.45)) * uPull);
  vec3 swirl = vec3(
    cos(angle) * radius * collapse,
    pos.y * (0.72 + gravity * 0.4) + sin(uTime * 0.9 + radius * 5.0) * 0.05,
    sin(angle) * radius * collapse
  );
  result.position = swirl;
  ${u}
  result.pointSize = uPointSize * (0.55 + gravity * 2.4);
  result.progress = progress;
  return result;
}
`,b=`
vec3 hsvToRgb(vec3 hsv) {
  vec3 rgb = clamp(
    abs(mod(hsv.x * 6.0 + vec3(0.0, 4.0, 2.0), vec3(6.0)) - vec3(3.0)) - vec3(1.0),
    vec3(0.0),
    vec3(1.0)
  );
  return hsv.z * mix(vec3(1.0), rgb * rgb * (vec3(3.0) - vec3(2.0) * rgb), hsv.y);
}

vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float alpha = 1.0 - smoothstep(0.18, 0.5, radius);
  float distanceToCore = length(vPosition.xz);
  float hue = mix(0.08, 0.62, smoothstep(0.05, 0.95, distanceToCore));
  vec3 color = hsvToRgb(vec3(hue, 0.88, 1.0));
  float core = 1.0 - smoothstep(0.0, 0.28, distanceToCore);
  color += vec3(1.0, 0.72, 0.28) * core * 0.75;
  return vec4(color, uAlpha * alpha * (0.72 + core * 0.28));
}
`,x=({isMobile:e,reducedMotion:t,pointer:n,strength:a})=>{let c=(0,_.useRef)(null),l=(0,_.useRef)(null),u=(0,_.useRef)(-1),d=(0,_.useMemo)(g,[]),m=(0,_.useMemo)(()=>({uPull:1,...p()}),[]);return(0,_.useEffect)(()=>()=>{d.forEach(e=>e.geometry.dispose()),d[0]?.material.dispose()},[d]),o(({clock:i},o)=>{let s=i.elapsedTime,d=Math.floor(s/8)%4,p=r.clamp((s%8-5.5)/2.5,0,1),m=p**2*(3-2*p);d!==u.current&&(c.current?.setModelA(d),c.current?.setModelB((d+1)%4),u.current=d),c.current?.updateProgress(m),c.current?.updateTime(s),f(c.current?.getPointsMesh()??null,n,a,o),l.current&&!t&&(l.current.rotation.z=Math.sin(s*.14)*.1,l.current.scale.setScalar(e?.82:1))}),(0,v.jsx)(`group`,{ref:l,scale:e?.82:1,children:(0,v.jsx)(s,{ref:c,models:d,modelA:0,modelB:1,pointsCount:e?7e3:2e4,pointSize:.07,baseColor:new i(`#ffb347`),alpha:.92,uniforms:m,vertexModifier:y,fragmentModifier:b,sizeAttenutation:!0})})},S=({homeUrl:e})=>{let{visible:t,isMobile:n,reducedMotion:r}=h(),{pointer:i,strength:o}=d();return(0,v.jsx)(m,{title:`Gravity Well`,index:`08 / 10`,kicker:`Gravity Well`,description:`Matter falls into a vortex as the camera moves toward its centre.`,accent:`#ffb347`,homeUrl:e,children:(0,v.jsxs)(a,{camera:{position:[0,0,3.8],fov:46},dpr:[1,1.35],frameloop:t&&!r?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:[(0,v.jsx)(l,{mode:`dive`,reducedMotion:r,pointer:i,strength:o}),(0,v.jsx)(x,{isMobile:n,reducedMotion:r,pointer:i,strength:o})]})})};export{S as GravityWellScene};