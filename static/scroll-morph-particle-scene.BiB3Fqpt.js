import{a as e,n as t}from"./scheduler.8Htqy825.js";import{E as n,M as r,N as i,a,b as o,f as s,i as c,n as l,r as u,t as d,w as f,x as p}from"./main.idrnD4E3.js";import{t as m}from"./morph-models.DO8dnk-6.js";var h=e(t(),1),g=a(),_=new s(`#ffffff`),v=`
uniform vec2 uPointer;
uniform float uPointerStrength;

VertexProperties modifier(vec3 pos, float progress) {
  VertexProperties result;
  vec2 offset = pos.xy - uPointer;
  float distanceToPointer = length(offset);
  float influence = 1.0 - smoothstep(0.0, 0.72, distanceToPointer);
  vec2 direction = offset / max(distanceToPointer, 0.001);

  result.position = pos + vec3(direction * influence * uPointerStrength, 0.0);
  result.pointSize = uPointSize;
  result.progress = progress;

  return result;
}
`,y=`
vec3 hsvToRgb(vec3 hsv) {
  vec3 rgb = clamp(
    abs(mod(hsv.x * 6.0 + vec3(0.0, 4.0, 2.0), vec3(6.0)) - vec3(3.0)) - vec3(1.0),
    vec3(0.0),
    vec3(1.0)
  );
  rgb = rgb * rgb * (vec3(3.0) - vec3(2.0) * rgb);
  return hsv.z * mix(vec3(1.0), rgb, hsv.y);
}

vec4 modifier(int index) {
  float radius = length(gl_PointCoord - vec2(0.5));
  float pointAlpha = 1.0 - smoothstep(0.28, 0.5, radius);
  vec3 depthAxis = normalize(vec3(0.32, 0.58, 0.75));
  float localDepth = dot(normalize(vPosition), depthAxis) * 0.5 + 0.5;
  float cameraDepth = clamp((1.0 - gl_FragCoord.z) * 4.0, 0.0, 1.0);
  float depth = clamp(localDepth * 0.82 + cameraDepth * 0.18, 0.0, 1.0);
  float angle = atan(vPosition.y, vPosition.x) / 6.28318530718 + 0.5;
  float hue = fract(angle * 0.72 + depth * 0.46 + float(index) * 0.035 + uTime * 0.018);
  vec3 color = hsvToRgb(vec3(hue, 0.94, 1.0));
  float highlight = pow(max(dot(normalize(vPosition), depthAxis), 0.0), 6.0) * 0.55;
  color = color * (0.8 + depth * 0.42) + vec3(highlight);

  return vec4(color, uAlpha * pointAlpha * (0.72 + depth * 0.28));
}
`,b=()=>{let e=(0,h.useRef)(null),t=(0,h.useRef)(null),a=(0,h.useRef)(0),s=(0,h.useRef)(0),l=(0,h.useRef)(new r),b=(0,h.useRef)(!1),x=(0,h.useRef)(0),S=(0,h.useRef)(new f),C=(0,h.useRef)(new i),w=(0,h.useRef)(new i),T=(0,h.useRef)(new i),E=(0,h.useRef)(new p),D=(0,h.useMemo)(()=>({uPointer:new r,uPointerStrength:0}),[]),O=(0,h.useMemo)(m,[]),{size:k,camera:A,raycaster:j}=c(),M=k.width<640,N=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;return(0,h.useEffect)(()=>{let e=e=>{e.pointerType!==`touch`&&(l.current.set(e.clientX/window.innerWidth*2-1,1-e.clientY/window.innerHeight*2),b.current=!0)},t=()=>{b.current=!1};return window.addEventListener(`pointermove`,e,{passive:!0}),window.addEventListener(`pointerleave`,t),()=>{window.removeEventListener(`pointermove`,e),window.removeEventListener(`pointerleave`,t),O.forEach(e=>e.geometry.dispose()),O[0].material.dispose()}},[O]),u(({clock:r},i)=>{let c=document.documentElement.scrollHeight-window.innerHeight,u=!N&&c>0?window.scrollY/c*(O.length-1):0,d=1-Math.exp(-i*2.4);s.current+=(u-s.current)*d;let f=Math.min(Math.floor(s.current),O.length-2),p=Math.max(0,Math.min(1,s.current-f)),m=p**2*(3-2*p),h=Math.sin(Math.PI*p)**2,g=o.clamp(s.current/(O.length-1),0,1);f!==a.current&&(e.current?.setModelA(f),e.current?.setModelB(f+1),a.current=f),e.current?.updateProgress(m),e.current?.updateTime(r.elapsedTime);let _=b.current&&!N?.12:0;x.current+=(_-x.current)*(1-Math.exp(-i*5)),t.current&&!N&&(t.current.position.x=Math.sin(g*Math.PI*2)*.1,t.current.position.y=Math.sin(g*Math.PI)*.08,t.current.position.z=h*.22,t.current.scale.setScalar((M?.82:1.12)*(1+h*.7)),t.current.rotation.set(.14+Math.sin(g*Math.PI*2)*.08,g*Math.PI*2,Math.cos(g*Math.PI*2)*.1));let v=e.current?.getPointsMesh();if(t.current&&v?.material instanceof n){t.current.updateMatrixWorld(),t.current.getWorldPosition(T.current),t.current.getWorldDirection(w.current),S.current.setFromNormalAndCoplanarPoint(w.current,T.current),j.setFromCamera(l.current,A);let e=j.ray.intersectPlane(S.current,C.current);if(e){E.current.copy(t.current.matrixWorld).invert(),e.applyMatrix4(E.current);let n=v.material.uniforms;n.uPointer.value.copy(e),n.uPointerStrength.value=x.current}}}),(0,g.jsx)(`group`,{ref:t,scale:M?.82:1.12,children:(0,g.jsx)(d,{ref:e,models:O,modelA:0,modelB:1,pointsCount:M?1e4:32400,pointSize:.034,baseColor:_,alpha:.82,uniforms:D,vertexModifier:v,sizeAttenutation:!0,fragmentModifier:y})})},x=()=>{let[e,t]=(0,h.useState)(!document.hidden),[n,r]=(0,h.useState)(window.innerWidth<640),i=window.matchMedia(`(prefers-reduced-motion: reduce)`).matches;return(0,h.useEffect)(()=>{let e=()=>t(!document.hidden),n=()=>r(window.innerWidth<640);return document.addEventListener(`visibilitychange`,e),window.addEventListener(`resize`,n,{passive:!0}),()=>{document.removeEventListener(`visibilitychange`,e),window.removeEventListener(`resize`,n)}},[]),(0,g.jsx)(`div`,{className:`particle-scene`,"aria-hidden":`true`,children:(0,g.jsx)(l,{camera:{position:[0,0,n?5.3:4.2],fov:40},dpr:[1,1.35],frameloop:e&&!i?`always`:`demand`,gl:{alpha:!0,antialias:!1,powerPreference:`high-performance`},children:(0,g.jsx)(b,{})})})};export{x as ScrollMorphParticleScene};