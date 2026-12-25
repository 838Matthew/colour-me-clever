// A photographer's light: one big softbox high on the left, a strip on the right, a pale ceiling.
import * as T from '../vendor/three.module.min.js';
export function makeEnv(renderer, tint='#ffffff'){
  const s=new T.Scene(), P=(w,h,x,y,z,i,c='#fff')=>{ const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
  s.add(new T.Mesh(new T.SphereGeometry(20,32,16),new T.ShaderMaterial({side:T.BackSide,uniforms:{t:{value:new T.Color(tint)}},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;uniform vec3 t;void main(){float u=p.y;vec3 c=mix(t*.30,vec3(.46,.47,.50),smoothstep(-.45,.25,u));c=mix(c,vec3(.72,.73,.76),smoothstep(.3,1.,u));gl_FragColor=vec4(c,1.);}'})));
  P(7,7,-7,8,7,7.5,'#fff8ee'); P(2.2,9,10,3,3,3.6,'#eef4ff'); P(9,3,0,10,-4,2.4); P(3,1.2,2,1.5,12,.8);
  const g=new T.PMREMGenerator(renderer), rt=g.fromScene(s,.018); g.dispose(); return rt.texture;
}
export function lights(scene){
  const key=new T.DirectionalLight('#FFF4E4',2.1); key.position.set(-3.2,6.2,5.2); key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.radius=7; key.shadow.bias=-.0006; key.shadow.normalBias=.02;
  const c=key.shadow.camera; c.left=-6;c.right=6;c.top=9;c.bottom=-6;c.near=.5;c.far=24; scene.add(key,key.target);
  const hemi=new T.HemisphereLight('#ffffff','#c9b49a',.35); scene.add(hemi); return {key,hemi};
}
