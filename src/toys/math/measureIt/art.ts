// Cut-paper drawings copied from the approved mockup phase2-measure-anim.html. Feet are at 0,0.
const K='stroke="#3a2a24" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
const eye=(x: number,y: number)=>`<ellipse cx="${x}" cy="${y}" rx="3.6" ry="4.8" fill="#3a2a24"/><circle cx="${x+1.2}" cy="${y-1.8}" r="1.5" fill="#fff"/>`;
const face=(y: number,d=9)=>eye(-d,y)+eye(d,y)+`<path d="M-4 ${y+9} Q0 ${y+13} 4 ${y+9}" fill="none" ${K}/><circle cx="${-d-6}" cy="${y+8}" r="3.5" fill="#f58b84" opacity=".75"/><circle cx="${d+6}" cy="${y+8}" r="3.5" fill="#f58b84" opacity=".75"/>`;
export const ART: Record<string, string>={
 '🍌':`<path d="M-26 -30 C-20 -4 8 4 28 -14 L24 -22 C8 -10 -10 -14 -18 -34Z" fill="#ffd23f" ${K}/><path d="M-18 -34 l-6 -5" fill="none" ${K}/>`,
 '🍓':`<path d="M0 0 C-22 -12 -30 -36 -14 -40 Q0 -44 14 -40 C30 -36 22 -12 0 0Z" fill="#e8413a" ${K}/><path d="M-14 -40 L0 -52 L14 -40 L0 -34Z" fill="#62c24c" ${K}/><path d="M-10 -26 v3 M2 -20 v3 M11 -28 v3" fill="none" stroke="#ffd766" stroke-width="3" stroke-linecap="round"/>`,
 '🌻':`<path d="M0 0 V-24" fill="none" stroke="#4f8f46" stroke-width="6"/><g fill="#ffd23f" ${K}><circle cy="-48" r="9"/><circle cx="14" cy="-40" r="9"/><circle cx="14" cy="-24" r="9"/><circle cy="-17" r="9"/><circle cx="-14" cy="-24" r="9"/><circle cx="-14" cy="-40" r="9"/></g><circle cy="-32" r="12" fill="#8a5a34" ${K}/>`,
 '🐸':`<ellipse cy="-18" rx="27" ry="19" fill="#62c24c" ${K}/><circle cx="-13" cy="-38" r="10" fill="#62c24c" ${K}/><circle cx="13" cy="-38" r="10" fill="#62c24c" ${K}/>${eye(-13,-38)}${eye(13,-38)}<path d="M-12 -16 Q0 -6 12 -16" fill="none" ${K}/>`,
 '🪶':`<path d="M-18 -2 C-14 -30 4 -52 22 -54 C22 -32 10 -10 -18 -2Z" fill="#7cc6ef" ${K}/><path d="M-22 2 L14 -42" fill="none" ${K}/>`,
 '🍎':`<path d="M0 -38 C10 -50 30 -40 26 -18 C22 0 8 2 0 -3 C-8 2 -22 0 -26 -18 C-30 -40 -10 -50 0 -38Z" fill="#e8413a" ${K}/><path d="M0 -38 Q2 -50 8 -52" fill="none" ${K}/><path d="M4 -46 q10 -10 18 -3 q-9 9 -18 3Z" fill="#62c24c" ${K}/>${face(-24)}`,
 '🐕':`<ellipse cy="-14" rx="24" ry="15" fill="#d9a25f" ${K}/><path d="M22 -18 q14 -4 12 -18" fill="none" stroke="#d9a25f" stroke-width="7" stroke-linecap="round"/><circle cy="-36" r="21" fill="#e8b878" ${K}/><path d="M-18 -50 q-18 6 -8 30 q10 -4 12 -20Z M18 -50 q18 6 8 30 q-10 -4 -12 -20Z" fill="#8a5a34" ${K}/>${face(-39,8)}`,
 '🚗':`<path d="M-32 -10 V-24 Q-30 -28 -20 -28 L-12 -44 H14 L24 -28 Q32 -28 32 -20 V-10Z" fill="#d8423a" ${K}/><path d="M-9 -40 H1 V-29 H-15Z M5 -40 H12 L19 -29 H5Z" fill="#c9ecf7" ${K}/><circle cx="-18" cy="-8" r="9" fill="#3a2a24"/><circle cx="18" cy="-8" r="9" fill="#3a2a24"/><circle cx="-18" cy="-8" r="3.5" fill="#ffd766"/><circle cx="18" cy="-8" r="3.5" fill="#ffd766"/>`,
 '🐘':`<path d="M-24 0 V-14 H-10 V0Z M10 0 V-14 H24 V0Z" fill="#8f9fbc" ${K}/><ellipse cy="-28" rx="32" ry="23" fill="#a9b8d4" ${K}/><ellipse cx="-27" cy="-38" rx="15" ry="19" fill="#c2cde2" ${K}/><ellipse cx="27" cy="-38" rx="15" ry="19" fill="#c2cde2" ${K}/>${face(-42,10)}<path d="M0 -32 q-2 22 12 22" fill="none" stroke="#a9b8d4" stroke-width="9" stroke-linecap="round"/>`,
 '🐈':`<path d="M20 -8 q22 -2 14 -28" fill="none" stroke="#f0a24a" stroke-width="8" stroke-linecap="round"/><ellipse cy="-18" rx="23" ry="19" fill="#f6b45e" ${K}/><path d="M-19 -52 L-20 -70 L-4 -59Z M19 -52 L20 -70 L4 -59Z" fill="#f6b45e" ${K}/><circle cy="-45" r="20" fill="#f9c27a" ${K}/>${face(-48,8)}`,
 '🐠':`<path d="M12 -12 L28 -24 V0Z" fill="#ffcf3f" ${K}/><ellipse cy="-12" rx="18" ry="13" fill="#ff8a3c" ${K}/><path d="M-1 -24 q4 11 0 24 M8 -22 q4 10 0 20" fill="none" stroke="#fffdf7" stroke-width="4"/>${eye(-8,-15)}`,
 '🐢':`<circle cx="-22" cy="-30" r="13" fill="#9fd57a" ${K}/><ellipse cx="-12" cy="-4" rx="8" ry="6" fill="#9fd57a" ${K}/><ellipse cx="18" cy="-4" rx="8" ry="6" fill="#9fd57a" ${K}/><path d="M-18 -8 Q-16 -40 6 -40 Q30 -38 30 -8Z" fill="#4f8f46" ${K}/><path d="M-4 -36 L4 -24 L-6 -12 M14 -36 L4 -24 L18 -12" fill="none" ${K}/>${eye(-27,-32)}${eye(-17,-32)}`,
 '🐼':`<ellipse cy="-18" rx="25" ry="20" fill="#3a2a24"/><ellipse cy="-16" rx="15" ry="15" fill="#fffdf7"/><circle cx="-18" cy="-64" r="9" fill="#3a2a24"/><circle cx="18" cy="-64" r="9" fill="#3a2a24"/><circle cy="-48" r="24" fill="#fffdf7" ${K}/><ellipse cx="-9" cy="-50" rx="8" ry="10" fill="#3a2a24"/><ellipse cx="9" cy="-50" rx="8" ry="10" fill="#3a2a24"/><circle cx="-8" cy="-51" r="3" fill="#fff"/><circle cx="10" cy="-51" r="3" fill="#fff"/><path d="M-6 -35 Q0 -29 6 -35" fill="none" ${K}/>`,
 '🍃':`<path d="M-22 0 C-24 -30 2 -40 22 -34 C20 -8 2 6 -22 0Z" fill="#62c24c" ${K}/><path d="M-22 0 L14 -28" fill="none" ${K}/>`,
 '🪚':`<path d="M-4 -30 L30 -6 L24 -6 L20 -2 L16 -8 L12 -3 L8 -13 L3 -9 L0 -19 L-8 -15Z" fill="#c9d3da" ${K}/><path d="M-22 -36 Q-6 -44 -2 -30 L-10 -14 Q-28 -16 -22 -36Z" fill="#8a5a34" ${K}/>`,
 '📏':`<rect x="-30" y="-30" width="60" height="18" rx="3" fill="#ffd766" ${K}/><path d="M-20 -30 v8 M-10 -30 v5 M0 -30 v8 M10 -30 v5 M20 -30 v8" fill="none" ${K}/>`,
 '⚖️':`<rect x="-26" y="-18" width="52" height="18" rx="6" fill="#d8423a" ${K}/><rect x="-30" y="-30" width="60" height="9" rx="4" fill="#c9d3da" ${K}/><circle cy="-9" r="6" fill="#fffdf7" ${K}/>`,
 '🫗':`<path d="M-18 -44 H16 L14 0 H-16Z" fill="#c9ecf7" ${K}/><path d="M-15 -20 H14 L13 -2 H-14Z" fill="#4fb3ea"/><path d="M16 -36 q16 2 0 22" fill="none" ${K}/>`,
 '🍚':`<path d="M-20 0 Q-30 -26 -8 -36 L-14 -48 H14 L8 -36 Q30 -26 20 0Z" fill="#ecd49a" ${K}/><path d="M-10 -36 H10" fill="none" ${K}/>`,
 '🧃':`<path d="M-17 0 V-34 L-9 -44 H9 L17 -34 V0Z" fill="#ff8a3c" ${K}/><circle cy="-17" r="9" fill="#ffd766" ${K}/><path d="M4 -44 L12 -56" fill="none" ${K}/>`,
 '🎀':`<path d="M0 -22 L-28 -38 V-6Z M0 -22 L28 -38 V-6Z" fill="#e8413a" ${K}/><circle cy="-22" r="8" fill="#d8423a" ${K}/>`,
 '👣':`<ellipse cx="-13" cy="-14" rx="9" ry="14" fill="#8a5a34" ${K}/><ellipse cx="13" cy="-30" rx="9" ry="14" fill="#8a5a34" ${K}/>`,
 '✏️':`<path d="M-30 -16 H16 L32 -10 L16 -4 H-30Z" fill="#ffcf3f" ${K}/><path d="M16 -16 L32 -10 L16 -4Z" fill="#f6dfb4" ${K}/><path d="M27 -12 L32 -10 L27 -8Z" fill="#3a2a24"/><rect x="-34" y="-16" width="9" height="12" fill="#ff7a8a" ${K}/>`,
 '🛏️':`<path d="M-32 0 V-44 H-24 V0Z M26 0 V-26 H32 V0Z" fill="#9a6038" ${K}/><rect x="-24" y="-22" width="52" height="14" fill="#4fb3ea" ${K}/><rect x="-22" y="-32" width="18" height="11" rx="5" fill="#fffdf7" ${K}/>`,
 '🚌':`<rect x="-34" y="-46" width="68" height="36" rx="9" fill="#ffb52e" ${K}/><path d="M-26 -38 h14 v13 h-14Z M-7 -38 h14 v13 h-14Z M12 -38 h14 v13 h-14Z" fill="#c9ecf7" ${K}/><circle cx="-19" cy="-9" r="9" fill="#3a2a24"/><circle cx="19" cy="-9" r="9" fill="#3a2a24"/>`,
 '☕':`<path d="M-16 -30 H14 L10 0 H-12Z" fill="#fffdf7" ${K}/><path d="M13 -24 q16 2 -2 15" fill="none" ${K}/><path d="M-13 -22 H11" stroke="#4fb3ea" stroke-width="7"/>`,
 '🚰':`<path d="M-26 -52 H6 Q22 -52 22 -34 V-28 H8 V-34 Q8 -38 2 -38 H-26Z" fill="#b9c6d8" ${K}/><path d="M-14 -52 V-62" fill="none" ${K}/><rect x="-24" y="-70" width="20" height="9" rx="4" fill="#e8413a" ${K}/><path d="M15 -22 Q6 -8 15 -2 Q24 -8 15 -22Z" fill="#4fb3ea" ${K}/>`,
 '🪣':`<path d="M-24 -38 H24 L17 0 H-17Z" fill="#62c24c" ${K}/><path d="M-22 -38 Q0 -68 22 -38" fill="none" ${K}/><ellipse cy="-38" rx="23" ry="6" fill="#4fb3ea" ${K}/>`,
 '🛁':`<path d="M-36 -34 H36 Q34 -6 18 -6 H-18 Q-34 -6 -36 -34Z" fill="#fffdf7" ${K}/><path d="M-22 -6 l-4 8 M22 -6 l4 8" fill="none" ${K}/><path d="M-30 -34 q10 -12 20 0 q10 -12 20 0 q10 -12 20 0" fill="#9ad8f5" ${K}/>`,
 '🎈':`<ellipse cy="-44" rx="26" ry="31" fill="#e8413a" ${K}/><path d="M-4 -13 h8 l-4 -5Z M0 -12 q8 6 0 14" fill="none" ${K}/><ellipse cx="-10" cy="-55" rx="6" ry="9" fill="#fff" opacity=".55"/>`,
 '🪨':`<path d="M-20 0 L-24 -12 L-10 -26 L10 -24 L24 -10 L18 0Z" fill="#8f9fbc" ${K}/><path d="M-8 -20 l6 6 M8 -18 l6 8" fill="none" ${K}/>`,
 '🚪':`<rect x="-20" y="-62" width="40" height="62" rx="3" fill="#b96a30" ${K}/><path d="M-12 -54 h24 v20 h-24Z M-12 -28 h24 v20 h-24Z" fill="#d9a25f" ${K}/><circle cx="12" cy="-30" r="3.5" fill="#ffd766" ${K}/>`,
 '📎':`<path d="M-24 -10 H18 q12 0 12 -9 t-12 -9 H-20 q-9 0 -9 6 t9 6 H14" fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/>`,
 '🌡️':`<rect x="-8" y="-62" width="16" height="50" rx="8" fill="#fffdf7" ${K}/><circle cy="-10" r="12" fill="#e8413a" ${K}/><rect x="-3" y="-44" width="6" height="32" fill="#e8413a"/>`,
};
/* Hoho in separate pieces, so hohoRig.ts can move each joint. Filled in below. */
export const HOHO={} as { torso(): string; arms(mood: string): string[]; head(): string; face(mood: string): string; foot(x: number): string };
export const FRIENDS: Record<string, (mood: string) => string>=(()=>{
const INK='#3a2a24',K=`stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const el=(tag: string,at: string,fill: string,extra=K)=>`<${tag} ${at} fill="${fill}" ${extra}/>`;
const P=(d: string,fill: string,extra?: string)=>el('path',`d="${d}"`,fill,extra);
const O=(x: number,y: number,rx: number,ry: number,fill: string,extra?: string)=>el('ellipse',`cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`,fill,extra);
const line=(d: string,w=5,c=INK)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dPath=(cx: number,cy: number,rx: number,ry: number)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${rx*2} 0a${rx} ${ry} 0 1 0 ${-rx*2} 0Z`;
let uid=0;
/* the paper-book look: a hard crescent of shade on one side, then the ink line, then a small gloss */
function cut(d: string,base: string,shade: string,gloss?: number[]){const id='c'+uid++;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${shade}"/><g clip-path="url(#${id})"><path d="${d}" fill="${base}" transform="translate(-13 -9)"/></g>`
    +P(d,'none')+(gloss?O(gloss[0],gloss[1],9,6,'#fff',`opacity=".55" transform="rotate(-35 ${gloss[0]} ${gloss[1]})"`):'');}
/* one face for everyone: tall oval eyes, two lights, wide pink cheeks */
function face(mood: string,y: number,dx=27,k=1){
  const eye=(x: number)=>mood==='happy'?line(`M${x-11} ${y+4}q11 -20 22 0`,6)
    :`<g class="lids"><ellipse cx="${x}" cy="${y}" rx="${(mood==='wow'?12:10)*k}" ry="${(mood==='wow'?18:15)*k}" fill="${INK}"/><ellipse cx="${x-3*k}" cy="${y-6*k}" rx="${3.8*k}" ry="${5.5*k}" fill="#fff"/><circle cx="${x+3*k}" cy="${y+7*k}" r="${2*k}" fill="#fff"/></g>`;
  const brow=mood==='hmm'?line(`M${100-dx-12} ${y-22}l21 -7`)+line(`M${100+dx-9} ${y-28}l21 7`):'';
  return eye(100-dx)+eye(100+dx)+brow+O(100-dx-16,y+19,13,8,'#ff7878','opacity=".5"')+O(100+dx+16,y+19,13,8,'#ff7878','opacity=".5"');}
const mouth=(mood: string,y: number)=>mood==='happy'?P(`M86 ${y}q14 26 28 0z`,'#8a2a2a')+O(100,y+10,7,4,'#ef6f6f','')
  :mood==='wow'?O(100,y+8,7,9,'#8a2a2a'):mood==='hmm'?line(`M87 ${y+9}c8 -10 16 8 26 -3`):line(`M89 ${y+1}q11 11 22 0`);
const shadow=O(100,207,52,7,INK,'opacity=".2"');
const feet=(c: string,s: string)=>cut(dPath(80,197,19,10),c,s)+cut(dPath(120,197,19,10),c,s);
const body=(c: string,s: string,belly?: string)=>cut('M76 146C62 164 58 182 66 194Q100 206 134 194C142 182 138 164 124 146Z',c,s)+(belly?O(100,176,19,17,belly,''):'');
const armList=(c: string,s: string,mood: string)=>(mood==='happy'?['M74 160Q40 150 36 122Q58 116 82 148Z','M126 160Q160 150 164 122Q142 116 118 148Z']
  :mood==='hmm'?['M74 156Q50 178 68 188Q82 180 86 162Z','M128 158Q142 170 108 150Q108 138 122 142Z']
  :['M74 154Q52 172 58 190Q76 186 84 164Z','M126 154Q148 172 142 190Q124 186 116 164Z']).map(d=>cut(d,c,s));
const arms=(c: string,s: string,mood: string)=>armList(c,s,mood).join('');
Object.assign(HOHO,{
  torso:()=>body('#6D5BD0','#4C3FA6')+O(100,174,25,21,'#F4ECFF','')+line('M87 170q6 7 12 0M101 170q6 7 12 0M94 182q6 7 12 0',3.5,'#B9A8F0'),
  arms:(m: string)=>armList('#6D5BD0','#4C3FA6',m),
  head:()=>cut('M38 62L32 12L72 32Q100 20 128 32L168 12L162 62C178 96 164 130 140 144Q100 164 60 144C36 130 22 96 38 62Z','#6D5BD0','#4C3FA6',[64,44])
    +O(72,88,31,33,'#F4ECFF','')+O(128,88,31,33,'#F4ECFF',''),
  face:(m: string)=>face(m,86,28)
    +(m==='happy'||m==='wow'?P('M89 108q11 -8 22 0l-11 24z','#F59E0B')+P('M94 118h12l-6 11z','#8a2a2a',''):P('M90 108q10 -6 20 0l-10 17z','#F59E0B')),
  foot:(x: number)=>cut(dPath(x,197,19,10),'#F59E0B','#c9780a'),
});
const HEAD=dPath(100,88,70,63);
const FRIENDS: Record<string, (mood: string) => string>={
 'Hoho the owl':(m: string)=>HOHO.torso()+HOHO.arms(m).join('')+HOHO.head()+HOHO.face(m)+HOHO.foot(80)+HOHO.foot(120),
 'Dog':(m: string)=>body('#eebd7a','#c99150','#fff1d8')+arms('#eebd7a','#c99150',m)+cut(HEAD,'#eebd7a','#c99150',[68,46])
   +cut('M50 38C12 38 10 108 30 122C54 118 62 80 70 42Z','#9a6038','#77462a')+cut('M150 38C188 38 190 108 170 122C146 118 138 80 130 42Z','#9a6038','#77462a')
   +O(100,116,31,23,'#fff1d8','')+face(m,88)+O(100,106,10,7,INK)+mouth(m,118)+feet('#eebd7a','#c99150'),
 'Cat':(m: string)=>line('M128 182q52 6 40 -50',18,INK)+line('M128 182q52 6 40 -50',11,'#f6a24e')+body('#f9b561','#d98a34','#fff1d8')+arms('#f9b561','#d98a34',m)
   +cut('M38 68L34 10L86 30Z','#f9b561','#d98a34')+cut('M162 68L166 10L114 30Z','#f9b561','#d98a34')+P('M45 46L43 24L64 34Z','#ff9a9a','')+P('M155 46L157 24L136 34Z','#ff9a9a','')
   +cut(HEAD,'#f9b561','#d98a34',[66,48])+line('M87 30v14M100 27v19M113 30v14',6,'#d98a34')+face(m,88)+P('M94 108h12l-6 7z','#e8413a')+mouth(m,118)
   +line('M36 104l22 3M38 120l21 -4M164 104l-22 3M162 120l-21 -4',3)+feet('#f9b561','#d98a34'),
 'Panda':(m: string)=>body('#4a3830','#2a1d18','#fffdf7')+arms('#4a3830','#2a1d18',m)+cut(dPath(48,36,23,23),'#4a3830','#2a1d18')+cut(dPath(152,36,23,23),'#4a3830','#2a1d18')
   +cut(HEAD,'#fffdf7','#e4d8c4')+O(72,90,22,27,'#4a3830','transform="rotate(32 72 90)"')+O(128,90,22,27,'#4a3830','transform="rotate(-32 128 90)"')
   +(m==='happy'?line('M62 92q11 -18 22 0M116 92q11 -18 22 0',6,'#fffdf7')+O(56,111,13,8,'#ff7878','opacity=".5"')+O(144,111,13,8,'#ff7878','opacity=".5"'):face(m,88,27,.85).replace(/fill="#3a2a24"/g,'fill="#160f0c"'))+O(100,110,9,6,INK)+mouth(m,120)+feet('#4a3830','#2a1d18'),
 'Turtle':(m: string)=>cut('M46 192C36 140 62 120 100 120S164 140 154 192Z','#62a653','#3f7d38')+body('#ecd49a','#c9a864')+line('M80 168h40M82 182h36',3,'#c9a864')+arms('#9fd57a','#6fb553',m)
   +cut(HEAD,'#a8dc82','#76b95a',[66,48])+O(80,38,9,6,'#76b95a','')+O(98,33,5,4,'#76b95a','')+face(m,86)+mouth(m,112)+feet('#9fd57a','#6fb553'),
 'Elephant':(m: string)=>body('#b9c7e0','#8b9cbd','#e3e9f6')+arms('#b9c7e0','#8b9cbd',m)+cut(dPath(32,86,31,48),'#b9c7e0','#8b9cbd')+cut(dPath(168,86,31,48),'#b9c7e0','#8b9cbd')+O(32,88,17,31,'#ffb3c1','')+O(168,88,17,31,'#ffb3c1','')
   +cut(dPath(100,84,60,60),'#c5d2ea','#93a4c6',[72,46])+face(m,76,25)
   +((d: string)=>line(d,21,INK)+line(d,13,'#c5d2ea'))(m==='happy'?'M100 98q-4 34 24 30q15 -6 9 -23':'M100 98q-2 28 6 40q8 10 18 2')+feet('#b9c7e0','#8b9cbd'),
};
return FRIENDS})();
export const friend=(name: string,mood: string,k: number)=>`<g transform="scale(${k}) translate(-100 -207)">${FRIENDS[name](mood)}</g>`;
/* a fresh copy every time, so clip ids never repeat */
for(const[ch,name]of[['🐕','Dog'],['🐈','Cat'],['🐢','Turtle'],['🐼','Panda'],['🐘','Elephant']])
  Object.defineProperty(ART,ch,{enumerable:true,get:()=>friend(name,'calm',.34)});

export const L='stroke="#3a2a24" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"';
export const ball=(x: number,y: number,k: number)=>`<rect x="${x-4}" y="${y-34*k}" width="8" height="${34*k}" fill="#9a6038" ${L}/><circle cx="${x}" cy="${y-52*k}" r="${24*k}" fill="#3f8f34" ${L}/><circle cx="${x-5*k}" cy="${y-56*k}" r="${18*k}" fill="#5cb844"/><ellipse cx="${x-11*k}" cy="${y-63*k}" rx="${5*k}" ry="${3*k}" fill="#fff" opacity=".5"/>`;
export const pine=(x: number,y: number)=>`<rect x="${x-4}" y="${y-18}" width="8" height="18" fill="#9a6038" ${L}/>`+[0,1,2].map(i=>`<path d="M${x} ${y-92+i*20} L${x+18+i*5} ${y-56+i*20} H${x-18-i*5}Z" fill="#3f8f34" ${L}/>`).join('');
export const mushroom=(x: number,y: number)=>`<path d="M${x-20} ${y} L${x-15} ${y-40} H${x+15} L${x+20} ${y}Z" fill="#f6dfb4" ${L}/><path d="M${x-9} ${y} V${y-20} Q${x} ${y-32} ${x+9} ${y-20} V${y}Z" fill="#b96a30" ${L}/><path d="M${x-40} ${y-38} Q${x-36} ${y-84} ${x} ${y-84} Q${x+36} ${y-84} ${x+40} ${y-38}Z" fill="#e8413a" ${L}/><g fill="#f9e3c4" ${L}><circle cx="${x-18}" cy="${y-56}" r="7"/><circle cx="${x+8}" cy="${y-70}" r="6"/><circle cx="${x+20}" cy="${y-52}" r="8"/></g>`;
export const flower=(x: number,y: number,c: string)=>`<path d="M${x} ${y} V${y-18} M${x} ${y-4} q12 0 14 -10 q-12 -2 -14 10" fill="#62c24c" ${L}/>`+[0,1,2,3,4].map(i=>`<circle cx="${x+Math.cos(i*1.257)*6}" cy="${y-22+Math.sin(i*1.257)*6}" r="4.5" fill="${c}" ${L}/>`).join('')+`<circle cx="${x}" cy="${y-22}" r="4" fill="#ffd766" ${L}/>`;
export const tufts=(pts: number[][])=>pts.map(([x,y])=>`<path d="M${x} ${y} v-7 M${x+5} ${y} v-11 M${x+10} ${y} v-8" stroke="#4f9a3c" stroke-width="2" fill="none" opacity=".6"/>`).join('');
