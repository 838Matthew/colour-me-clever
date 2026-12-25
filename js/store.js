// what this phone remembers. If it won't let us keep anything, the game still plays
export const store={ get(k,d){ try{ const v=JSON.parse(localStorage.getItem('cmc.'+k)); return v??d; }catch{ return d; } }, set(k,v){ try{ localStorage.setItem('cmc.'+k,JSON.stringify(v)); }catch{} }, del(k){ try{ localStorage.removeItem('cmc.'+k); }catch{} } };
