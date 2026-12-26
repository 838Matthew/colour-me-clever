// The wooden spoon, turned from the same wood as everybody. hold(actor) puts one in somebody's hand and gives back a way to take it away.
import { T, V3, rod, ball, place, merge } from './turning.js';
export function hold(stage,a,side=1){
  const g=new T.Group(), m=new T.Mesh(merge([rod(V3(0,-.12,0),V3(0,.62,0),.030,.024,16),place(ball(1,30,20),0,.80,0,0,0,0,[.155,.215,.050]),place(ball(1,24,16),0,.80,.020,0,0,0,[.118,.170,.040])]),stage.plankMat());
  m.castShadow=true; g.add(m); g.position.y=-.30; g.rotation.x=Math.PI; a.arms[side].el.add(g); return ()=>{ g.removeFromParent(); m.geometry.dispose(); };
}
