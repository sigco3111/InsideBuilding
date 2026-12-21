// The physical length of the bones is also used for foot placement. Vary the
// frame around those bones so a broad or tall guest can use the same stairs.
// Measurements are shoulder, chest depth, hip width and arm girth multipliers.
const bodyFrames=[
 [.932,.916,.917,.87], [1.008,.957,.958,.98], [1.112,1.048,1.022,1.16],
 [1.024,1.103,1.12,1.042], [1.109,1.169,1.147,1.132], [.986,.994,1.092,.966]
];
function wardrobeSample(id,n){
 let k=Math.imul(id+833,n*137+3181);k=Math.imul(k^(k>>>16),0x7feb352d);
 return ((k^(k>>>15))>>>0)/4294967296;
}
// Interpolate the actual jacket rings so pockets, facings and stitched lines
// follow a changing abdomen or chest. All details on one bodice share a mesh.
function frontDetails(chest,rows){
 const xyz=[],rgb=[],idx=[];
 function front(x,y){
   let j=1;
   while(j<rows.length-1&&rows[j][0]<y)j++;
   const a=rows[j-1],b=rows[j],t=clamp((y-a[0])/(b[0]-a[0]),0,1);
   const r=x/mix(a[1],b[1],t);
   return mix(a[3],b[3],t)+mix(a[2],b[2],t)*Math.sqrt(Math.max(.04,1-r*r));
 }
 // From top to bottom, [y, inner edge, outer edge, optional edge relief].
 function panel(colour,lines,side=1,offset=.005,fold=.002){
   const col=new THREE.Color(colour);
   let prev=null;
   function strip(y,a,b,lift=0){
     const base=xyz.length/3;
     for(let k=0;k<=segments;k++){
       const u=k/segments,x=mix(a,b,u)*side;
       const curve=Math.sin(Math.PI*u),z=front(x,y)+offset+lift+curve*fold;
       const ao=.79+.18*curve+(k===0?.083:0);
       xyz.push(x,y,z);rgb.push(ao*col.r,ao*col.g,ao*col.b);
       if(prev!==null&&k){
         const i=prev+k,l=base+k;
         if(side>0)idx.push(i-1,l-1,i,i,l-1,l);
         else idx.push(i-1,i,l-1,i,l,l-1);
       }
     }
     prev=base;
   }
   const segments=lines.some(p=>p[2]-p[1]>.1)?10:4;
   strip(...lines[0]);
   for(let j=1;j<lines.length;j++){
     const a=lines[j-1],b=lines[j];
     // The collar curves sharply in the final two centimetres of the neckline.
     const steps=Math.max(1,Math.ceil((a[0]-b[0])/(a[0]>.5?.006:.024)));
     for(let i=1;i<=steps;i++){
       const f=i/steps;
       strip(mix(a[0],b[0],f),mix(a[1],b[1],f),mix(a[2],b[2],f),mix(a[3]||0,b[3]||0,f));
     }
   }
 }
 function finish(){
   if(!idx.length)return;
   const g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
   g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
   g.setIndex(idx);g.computeVertexNormals();
   model(chest,g,0,0,0,1,1,1,figureMat);
 }
 return {front,panel,finish};
}
function dressResident(parent,data,id,floor,act){
 const [name,role,coat,pants,hair]=data;
 const metal=id%2?0xb5956b:0xc8bcaa;
 const faceKey=castKey(id,['bob','pony','bun'].includes(hair));
 const lean=['an','yun','joo','so','sil','kate','rin','ada'].includes(faceKey);
 const sample=n=>wardrobeSample(id,n),pick=(n,list)=>list[Math.floor(sample(n)*list.length)];
 const sport=floor===3||id===4||id===5, service=id===2||id===11||id===20||act==='serve';
 const office=[4,7,9].includes(floor)||[0,12,15].includes(id);
 const blazer=!sport&&!service&&([7,10,13,14,16,17,63,66,67,93].includes(id)||id>=22&&office&&sample(4)<.44);
 const shirted=!blazer&&!sport&&!service&&([0,6,8,12,15,40,61].includes(id)||id>=22&&sample(9)<(office?.54:.12));
 const tie=[0,13,15].includes(id)||blazer&&!lean&&id%3!==2;
 const casual=!sport&&!service&&!blazer&&!shirted;
 const namedLooks={1:'polo',3:'cardigan',9:'polo',18:'crew',19:'field',21:'hood',
   23:'cardigan',25:'hood',27:'field',28:'rollneck',29:'crew',47:'hood',48:'field',
   49:'rollneck',50:'cardigan',55:'field',57:'cardigan',58:'crew',59:'hood',60:'crew',
   80:'cardigan',81:'rollneck',82:'field',91:'field',94:'hood',95:'cardigan',96:'field',97:'field'};
 const cut=casual?(namedLooks[id]||pick(18,['field','hood','polo','crew','rollneck','cardigan','crew'])):'';
 const polo=cut==='polo',field=cut==='field',hood=cut==='hood',rollneck=cut==='rollneck',cardigan=cut==='cardigan';
 const short=sport||service||polo||(cut==='crew'&&sample(23)<.43);
 const roll=!short&&!blazer&&id!==0&&(field||shirted&&(!tie&&sample(10)<.56||id===6));
 const vest=sport&&(lean||id===5)&&act!=='coach'&&act!=='jog';
 const skin=pigment(skinTone(faceKey),.95+.08*sample(21));
 const fabric=blazer?pick(1,[0x25344b,0x754434,0x455665,0x263846,0x453c43,0x40495d,0x8e644f,0x616858,0x786b63]):
   shirted&&id!==0?pick(27,[0xc8d7e3,0xa4bcd0,0xebe6d9,0x7390ab,0x98aab4,0xf7ecdb,0xb8c8c4]):coat;
 const slacks=sport?pick(22,[0x1d2739,0x222839,0x413445,0x2b393d]):blazer&&id%3===0?pigment(fabric,.68):pants;
 const pattern=blazer?pick(8,['linen','pinstripe','solid','linen','check']):shirted?(id===0?'solid':pick(2,['linen','pinstripe','linen','check'])):
   field?pick(7,['check','denim','check']):cardigan||rollneck||hood?'knit':sport?'solid':service?'linen':polo?'stripe':pick(6,['stripe','linen','knit']);
 const legPattern=casual&&sample(19)<.59?'denim':blazer&&pattern==='pinstripe'?'pinstripe':sport?'solid':'linen';
 const bare=id===4||act==='class'||act==='stretchMat',shorts=sport&&!lean&&!bare;
 const trainers=sport||casual||[1,6,8,18].includes(id);
 const shoe=bare?skin:trainers?(id%2?0xd4d3c9:0x455568):id%3===0?0x492f26:0x22212a;
 const bone=0xf1ebdb,dark=0x22222d,belt=id%3===1?0x543428:0x29232a;
 const mixId=(id*17+3)%13/12;
 const stature=(lean?.908:.964)+mixId*.083+(id===5?.027:0);
 const frame=id===5?2:id===0||id===13?4:id===4?0:sport?pick(5,[0,1,1,2]):pick(5,[0,1,1,2,3,4,5]);
 const [breadth,depth,pelvic,bulk]=bodyFrames[frame];
 const width=breadth*(lean?.899:.994)*(.971+.056*sample(12));
 const chestDepth=depth*(lean?.95:1)*(.972+.056*sample(13));
 const hips=pelvic*(lean?.987:1)*(.972+.054*sample(11));
 const girth=bulk*(lean?.862:1);
 const shoulder=(vest?.158:.174)*width,hipOffset=.089*hips;
 const root=group(parent),body=group(root),torso=group(body),head=group(torso,0,.582,.019);
 root.scale.setScalar(stature);
 const contact=group(root);
 shade(contact,0,-.011,.032,.821,.71);shade(contact,0,-.007,-.031,.511,.66);
 const portrait=realisticPortrait(head,id,lean,act);
 head.scale.setScalar(.989+(1-stature)*.45+.032*sample(17));
 const chest=group(torso);chest.scale.set(width,1,chestDepth);
 const lower=group(body);lower.scale.set(hips,1,.34*hips+.66*chestDepth);
 const limbs=[];
 function bindHand(hand,s){
   const handSize=.59+.41*girth;
   const palm=sectionMesh(hand,'palm'+s,[[-.098,.008,.026,.001,.85],[-.084,.015,.036,.001,.93],[-.074,.016,.039,.002],[-.058,.018,.04,.002],[-.043,.021,.038,.002],[-.017,.023,.033,.001],[.015,.022,.027]],skin,16,(q,a,v,c,j)=>{
     q.x-=s*Math.max(0,c)*.005;
     q.y+=.007*Math.max(0,-c)**2*(1-j/7);
     q.k*=1-.1*Math.max(0,-v*s);
   });
   palm.scale.set(handSize,1,handSize);
   const fingers=group(hand,0,-.082,0);
   fingers.scale.set(handSize,1,handSize);
   // A bent cross section for the distal phalanx softens the grasp even at
   // rest. The four knuckles are staggered, with the shorter little finger
   // curling in first. The shared pivot is animated by the grasp controller.
   for(let f=0;f<4;f++){
     const digit=sectionMesh(fingers,'digit'+s,[
       [-.081,.003,.003,0,.96,-s*.014],[-.078,.006,.006,0,1.03,-s*.013],[-.069,.007,.007,0,1.02,-s*.01],
       [-.056,.007,.007,0,.89,-s*.006],[-.051,.008,.008,0,.97,-s*.004],[-.036,.008,.008,0,.91,-s*.001],
       [-.029,.009,.0085],[-.01,.009,.009],[.009,.009,.009,0,.88]
     ],skin,8);
     const radius=[.86,.98,1,.98][f];
     digit.position.set(0,f===0?.008:0,-.026+.0175*f);
     digit.scale.set(radius,[.748,.932,1,.934][f],radius);
     digit.rotation.set(.031*(1.5-f),0,-s*(.242-f*.067));
   }
   const thumb=sectionMesh(hand,'thumb'+s,[[-.086,.006,.006,.047,1,-s*.032],[-.079,.01,.01,.046,1,-s*.03],[-.065,.011,.012,.043,.89,-s*.027],[-.056,.012,.013,.039,1,-s*.024],[-.041,.016,.016,.028,1,-s*.018],[-.016,.013,.012,.02,.95,-s*.01]],skin,10);
   thumb.scale.copy(palm.scale);
   if(s===-1&&id%8===3)rod(fingers,0,-.007,-.008,-s*.001,-.012,-.008,.0097,metal);
   return fingers;
 }
 const style=[4,34,35,37,39].includes(id)?'studio':[5,36,38].includes(id)?'track':
    [7,18,23,28,32,41,43,49,57,60,68,70,77,80,84].includes(id)?'sweater':
    [3,8,19,25,29,45,50,56,58,69,74,83,85].includes(id)?'tee':null;
 if(style){
   const shape=library.get(style).info;
   for(const s of [-1,1]){
     const hip=group(body,s*shape.hips,0,0),knee=group(hip,0,-legA,0),ankle=group(knee,0,-legB,0);
     const upper=group(torso,s*shape.shoulder,shape.tpose?.462:.459,-.004),elbow=group(upper,0,-.299,0),hand=group(elbow,0,-.256,0);
     const fingers=bindHand(hand,s);
     sectionMesh(elbow,'wrist link',[[-.274,.018,.024],[-.252,.022,.026],[-.232,.022,.026],[-.205,.02,.022]],skin,16);
     if(style==='sweater')clothSection(elbow,'rib cuffs',[[-.265,.034,.04],[-.257,.037,.041],[-.205,.038,.043],[-.194,.041,.043]],id===77?0xb4c7d2:coat,16,null,'knit');
     limbs.push({s,hip,knee,ankle,upper,elbow,hand,fingers});
   }
   sectionMesh(torso,'crew neck skin',[[.467,.049,.044],[.504,.052,.049],[.536,.049,.047],[.56,.046,.046,.001,.9],[.581,.045,.044,.003,.82],[.605,.042,.041,.005,.75]],skin,32);
   fitWardrobe(style,body,torso,limbs,skin,id,id===77?0xb4c7d2:coat);
   return {name,role,root,body,torso,head,contact,limbs,stature,...portrait};
 }
 clothSection(lower,'beltline',[
   [-.052,.08,.063,-.003,.79],[-.032,.139,.094,-.01,.84],[.015,.166,.11,-.008,.94],[.063,.162,.111,-.005],
   [.091,.152,.101,0,.87],[.121,.137,.089,0,.8]
 ],slacks,20,tailoring,legPattern);
 const base=blazer?-.046:shirted?.096:vest?.098:field||cardigan?.022:.067;
 const relaxed=hood||field||cardigan;
 const fit=frame===4||frame===3||relaxed?'full':frame===0||frame===2||lean?'fitted':'regular';
 const lowerRatio=Math.round(hips/width*10)/10;
 const torsoKey=[fit,base,vest,lean,lowerRatio].join('/');
 const rows=[
   [base,.181,.134,-.004,.73],[base+.011,.188,.14,-.005,.89],
   [base+.03,.186,.139,-.004,.99],[.174,.159,.118,0,.88],[.196,.157,.114,0,1.01],
   [.225,.151,.111,0,.98],[.277,.149,.111,-.003,.97],[.314,.159,.117,-.006,.94],
   [.366,.171,.124,.001,1.01],[.416,.178,.121,-.001,1],[.468,.185,.114,-.007,.98],
   [.499,.196,.102,-.01,.99],[.519,.167,.093,-.009,1.04],[.534,.127,.082,-.006,.99],[.543,.092,.075,-.004,.94],[.55,.064,.064,-.003,.87]
 ];
 if(shirted){
   rows[0][1]=.156;rows[1][1]=.159;rows[2][1]=.162;
   rows[0][2]=.116;rows[1][2]=.119;rows[2][2]=.12;
 }
 for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(i<3)row[1]*=lowerRatio;
   if(i>=3&&i<=7){
     const contour=Math.sin((i-1)*.404);
     row[1]+=contour*((fit==='full'?.025:fit==='fitted'?-.008:0)+(lowerRatio-1)*.083);
     row[2]+=contour*(fit==='full'?.018:fit==='fitted'?-.007:0);
     if(fit==='full')row[3]+=.007*contour;
   }
   if(lean&&i>=8&&i<=9){row[2]+=.007;row[3]+=.004}
 }
 if(vest){
   // Under the tank the shoulder is a single uninterrupted skin surface.
   // Carry the deltoid inward to the collarbones, then wrap the narrow fabric
   // straps over it and shape the cutout below the base of the neck.
   sectionMesh(chest,'clavicle',[
     [.392,.155,.075,-.006,.82],[.417,.181,.078,-.008,.93],
     [.443,.199,.075,-.008,.98],[.468,.209,.071,-.005],
     [.488,.212,.066,-.006],[.502,.195,.065,-.006],[.519,.166,.064,-.005],
     [.527,.133,.063,-.002],[.539,.092,.061],[.55,.065,.056],
     [.566,.053,.051],[.585,.048,.049,.002,.97],[.611,.05,.048,.004,.9],
     [.633,.052,.05,.005,.8],[.646,.055,.053,.006,.72]
   ],skin,32,(q,a,s,c,j)=>{
     q.y+=.008*Math.abs(s)**2*Math.sin(Math.PI*Math.min(10,j)/10);
     q.k*=1+.045*Math.sin(8*a)*Math.max(0,c)**2;
   });
   rows[9][1]=.168; rows[10][1]=.146;rows[11][1]=.137;
   rows[12][1]=.132;rows[13][1]=.122;rows[14][1]=.111;rows[15][1]=.096;
   for(const s of [-1,1]){
     // The front of each strap overlaps the chest by two centimetres and
     // wraps around the upper trapezius to meet the back below the shoulder.
     clothSection(chest,'tank strap'+s,[
       [.459,.031,.092,-.009,.91,.101*s],[.479,.03,.091,-.008,.98,.097*s],
       [.499,.029,.085,-.007,1,.094*s],[.514,.028,.078,-.005,1,.091*s],
       [.528,.025,.065,-.004,1,.088*s],[.54,.024,.054,-.003,1,.086*s],
       [.547,.023,.039,-.003,.99,.084*s],[.551,.021,.018,-.003,.95,.083*s]
     ],fabric,20,(q,a,v)=>{q.y-=.009*Math.max(0,s*v);q.k*=1-.12*v*v},'solid');
   }
 }
 if(blazer)rows.splice(3,0,[.091,.183*lowerRatio,.138,-.003,.92]);
 clothSection(chest,'tailored'+torsoKey,rows,fabric,28,(q,a,s,c,j)=>{
   const side=Math.abs(s),tension=.24+.76*side;
   const drape=Math.sin(a*10+q.y*6)+.54*Math.sin(a*16-q.y*17);
   const fold=.0032*drape*tension*(j>=11?.45:1);
   const crease=.0036*Math.sin(63*q.y+5*s)*Math.exp(-((q.y-.19)**2)/.009);
   q.x+=s*(fold+crease);q.z+=c*(fold+crease*tension);
   q.k*=1+fold*20+crease*18-.097*side**9;
   q.y+=.0027*Math.sin(3*a+j*.69)*(q.y>.49?.16:1);
   if(vest&&j>=10){
     const cut=smooth(q.y,.455,.55);
     q.y-=cut*(.042*Math.max(0,c)**2+.014*Math.max(0,-c)**2);
     if(j===15)q.k*=.79;
   }
   if(j<4&&blazer)q.y+=.033*Math.pow(Math.max(0,c),18);
 },pattern);
 if(!vest)sectionMesh(torso,'neck',[[.511,.07,.066,-.006,.86],[.539,.061,.059,0,.91],[.556,.053,.054,0,.95],[.578,.047,.049,0,.92],[.602,.047,.047,.002,.86],[.625,.05,.049,.004,.77],[.647,.053,.053,.006,.72]],skin,24,(q,a,s,c,j)=>{
   q.z+=.0017*Math.cos(8*a+j*.35)*Math.max(0,c);
   q.k*=1+.057*Math.cos(8*a+j*.35)*Math.max(0,c);
 }).scale.x=.64+.36*girth;
 const {front,panel,finish}=frontDetails(chest,rows);
 const facing=pigment(fabric,blazer?1.67:1.19);
 const contrast=pigment(fabric,.59);
 const cotton=blazer?pick(11,[bone,0xd3dfe9,0xf2efe8,0xb7c9cf]):shirted?pigment(fabric,1.08):facing;
 const button=(x,y,c=metal,r=.007,h=.01)=>ball(chest,x,y,front(x,y)+h,r,r,.0036,c);
 const placket=(y1,y2,c,side=1)=>panel(c,[[y1,0,.017],[y2,0,.017]],side,.008,.001);
 function breastPocket(side){
   panel(pigment(fabric,.96),[[.415,.052,.136],[.336,.052,.135],[.316,.091,.094]],side,.006);
   panel(facing,[[.417,.052,.139],[.404,.052,.139],[.394,.091,.096]],side,.011);
   button(.094*side,.404,metal,.0045,.015);
 }
 if(blazer||cardigan||field){
   const open=field?.113:cardigan?.366:.269;
   const inner=field||cardigan?(sample(33)<.76?bone:0x32343f):cotton;
   panel(inner,[[.544,-.062,.062,.004],[.519,-.066,.066],[.482,-.064,.064],[.414,-.051,.051],[open,-(field?.046:.004),field?.046:.004]],1,.007);
   if(cardigan)clothSection(chest,'crew under cardigan',[[.529,.077,.084],[.536,.082,.087],[.55,.073,.076],[.557,.062,.064]],inner,24,null,'knit');
   for(const s of [-1,1]){
     if(blazer){
       panel(facing,[[.544,.055,.083,.006],[.519,.059,.116,.003],[.493,.057,.141,.004],[.472,.053,.098],[.454,.051,.131,.004],
         [.414,.042,.111],[.376,.031,.092],[.299,.009,.052],[.249,.002,.008]],s,.012,.004);
       panel(contrast,[[.495,.061,.067],[.376,.028,.034],[.265,.001,.005]],s,.012,.001);
       panel(contrast,[[.146,.064,.134],[.133,.064,.134]],s);
       panel(facing,[[.159,.062,.135],[.14,.062,.135]],s,.009);
     }else{
       const edge=field?.042:.001;
       panel(facing,[[.544,.056,.081,.007],[.519,.059,.084],[.476,.052,.078],[.418,.042,.068],[open,edge,edge+.025],[base+.016,edge,edge+.025]],s,.012);
       if(field)breastPocket(s);
       else panel(contrast,[[.198,.062,.149],[.103,.062,.149],[.082,.091,.129]],s);
     }
   }
   if(blazer){
     panel(facing,[[.402,.075,.143],[.393,.075,.143]],1,.009);
     if(!tie)panel(cotton,[[.429,.114,.12],[.403,.088,.137]],1,.007);
     for(const y of [.227,.155])button(.004,y,metal,.0085);
     panel(contrast,[[.258,.002,.007],[.112,.002,.007],[.012,.019,.025]],1);
   }else{
     for(let y=field?.45:.329;y>base+.054;y-=.081)button(field?.057:.003,y,field?metal:0x674e3b,.007,.014);
   }
 }
 if(blazer||shirted||polo||field){
   if(shirted||polo){
     for(const side of [-1,1])placket(.527,polo?.403:.115,pigment(fabric,side===1?.92:1.094),side);
     for(let y=.466;y>(polo?.39:.118);y-=.064)button(.003,y,bone,.005,.011);
     if(shirted){
       if(!tie&&!office)breastPocket(1);
       // Follow the tucked hem when the speaker leans over the table.
       const waist=group(chest);
       waist.scale.x=lowerRatio;
       sectionMesh(waist,'belt',[[.079,.169,.127,0,.86],[.084,.173,.133],[.113,.172,.132],[.118,.169,.131]],belt,28);
       rounded(waist,0,.1,.135,.047,.029,.01,'steel');
       rounded(waist,0,.101,.14,.033,.016,.004,belt);
       for(const s of [-1,1])box(waist,.071*s,.099,.121,.015,.042,.01,slacks,.34*s);
     }
   }
   const collar=field?fabric:cotton;
   clothSection(chest,'spread collar',[[.527,.078,.075,0,.85],[.543,.075,.074],[.561,.062,.062]],collar,24,null,'linen');
   for(const s of [-1,1])panel(collar,[[.544,.027,.055],[.531,.008,.067],[.503,.026,.061],[.472,.049,.051]],s,.021,.005);
   if(tie){
     const silk=pick(43,[0x723838,0x25344d,0x3d5352,0x482b3c]);
     panel(silk,[[.535,-.021,.021],[.512,-.012,.012],[.465,-.013,.013],[.414,-.017,.017],[.368,-.021,.021],[.304,-.02,.02],
      ...(blazer?[[.272,-.005,.005]]:[[.208,-.023,.023],[.163,-.021,.021],[.138,0,.001]])],1,.015,.004);
     if(id===0||id===13)rod(chest,-.02,.342,front(0,.342)+.022,.021,.345,front(0,.345)+.022,.003,metal);
   }
 }else{
   const edging=sport?pigment(fabric,.8):facing;
   if(rollneck){
     clothSection(chest,'knit neck',[[.506,.114,.097],[.539,.082,.081],[.555,.07,.072],[.56,.074,.074],[.587,.068,.068],[.593,.063,.061]],fabric,20,tailoring,'knit');
   }else if(hood){
     clothSection(chest,'hood',[[.284,.044,.03,-.13,.62],[.329,.109,.046,-.126,.82],[.375,.132,.063,-.127],[.425,.144,.061,-.119],[.501,.134,.076,-.077],[.551,.112,.079,-.041],[.57,.091,.067,-.038]],fabric,20,tailoring,'knit');
     clothSection(chest,'hood neck',[[.49,.124,.109],[.536,.134,.106],[.569,.091,.089],[.579,.074,.071]],facing,20,tailoring,'knit');
     for(const s of [-1,1]){
       button(.036*s,.5,0x605955,.008,.016);
       const y=.333+.022*s;
       panel(bone,[[.504,.033,.039],[.415,.047,.053],[y,.039,.045]],s,.016);
       button(.042*s,y,dark,.005,.017);
     }
     panel(pigment(fabric,.92),[[.254,-.073,.073],[.174,-.123,.123],[.102,-.123,.123]],1,.011);
     for(const s of [-1,1])panel(facing,[[.248,.068,.077],[.168,.115,.124]],s,.015);
   }else if(!vest&&!cardigan){
     clothSection(chest,'binding',[[.531,.099,.089],[.542,.089,.086],[.552,.073,.073],[.558,.065,.066]],edging,24,null,'knit');
   }
 }
 if(casual&&!field){
   clothSection(chest,'hem'+base,[[base-.003,.183,.138,-.004,.8],[base,.191,.143,-.004],[base+.021,.191,.142,-.004]],pigment(fabric,.84),20,null,'knit').scale.x=lowerRatio;
 }
 if((rollneck||cut==='crew'||cardigan)&&lean&&sample(46)<.64){
   for(const s of [-1,1])panel(metal,[[.543,.078,.082],[.49,.067,.071],[.422,.001,.005]],s,.017);
   button(0,.417,metal,.01,.019);
 }
 if(office&&!tie&&id%3!==2&&!hood){
   for(const s of [-1,1]){
     panel(dark,[[.536,.081,.09],[.427,.062,.071],[.291,.001,.01]],s,.022);
   }
   const tag=group(chest,0,.261,front(0,.261)+.023);
   rounded(tag,0,0,0,.063,.083,.008,bone);
   box(tag,0,.025,.005,.059,.017,.003,0x437399);
   box(tag,-.014,-.004,.005,.02,.023,.003,0x957463);
   box(tag,.013,-.003,.005,.019,.004,.003,0x455469);
 }
 if(service){
   const apron=id===20?0x294758:floor===6?0x244c40:0x955133;
   panel(apron,[[.447,-.092,.092],[.365,-.107,.107],[.209,-.13,.13],[.087,-.149,.149]],1,.011);
   panel(pigment(apron,1.5),[[.352,-.066,.066],[.259,-.066,.066],[.244,-.054,.054]],1,.018);
   panel(0xd1a876,[[.352,-.066,.066],[.346,-.066,.066]],1,.021);
   for(const s of [-1,1]){
     panel(apron,[[.548,.063,.082],[.419,.065,.084]],s,.01);
     button(.074*s,.42,0xcb9452,.008,.016);
   }
   clothSection(lower,'apron',[[-.163,.202,.157,.011,.93],[.018,.185,.148,0],[.121,.166,.137,0]],apron,20,tailoring,'denim');
   rounded(lower,0,.01,.153,.174,.092,.012,pigment(apron,1.22));
   box(lower,0,.055,.161,.175,.007,.004,0xc7966d);
 }
 if(id===0){
   for(const s of [-1,1]){
     box(chest,s*.142,.522,-.01,.079,.012,.065,0x23304a).rotation.z=-s*.21;
     box(chest,s*.146,.531,-.01,.011,.009,.062,'bronze').rotation.z=-s*.21;
   }
   rounded(chest,.084,.397,.117,.062,.025,.007,'bronze');
 }
 if(sport){
   clothSection(lower,'athletic waistband',[[.047,.168,.123],[.078,.166,.122],[.093,.163,.12],[.106,.153,.106]],slacks,24,null,'knit');
   for(const side of [-1,1])panel(contrast,[[.454,.143,.152],[.357,.132,.143],[.22,.113,.127],[.151,.129,.141]],side,.01);
   panel(bone,[[.439,.062,.08],[.431,.053,.071],[.423,.047,.066]],1,.007);
   if(act==='jog')panel(facing,[[.439,.082,.098],[.423,.07,.084]],1,.007);
 }
 for(const s of [-1,1]){
   const hip=group(body,s*hipOffset,0,0),knee=group(hip,0,-legA,0),ankle=group(knee,0,-legB,0);
   const fit=sport?'active':sample(25)<.35?'loose':'taper';
   const thick=fit==='loose'?.011:fit==='active'?-.004:.003;
   const leg=(shorts?sectionMesh:clothSection)(hip,'thigh'+fit+shorts,[
     [-.478,.033,.037,.002,.79],[-.456,.051+thick,.055+thick,.003,.93],
     [-.43,.055+thick,.057+thick,.004],[-.398,.058+thick,.064+thick,.003,.9],
     [-.359,.057+thick,.067+thick,-.001],[-.32,.064+thick,.076+thick,-.004],
     [-.253,.07+thick,.084+thick,-.003],[-.149,.081,.099,-.007],
     [-.07,.086,.103,-.009,.96],[.005,.082,.106,-.012,.92],[.066,.06,.084,-.013,.82],[.09,.025,.061,-.009,.76]
   ].slice(0,shorts?7:undefined),shorts?skin:slacks,16,sport?null:tailoring,legPattern);
   leg.scale.set(hips,1,.55+.45*hips);
   if(shorts){
     clothSection(hip,'shorts',[[-.265,.092,.101,0,.8],[-.25,.098,.106],[-.213,.094,.104],[-.048,.093,.121,-.009],[.038,.091,.121,-.008],[.067,.076,.113]],slacks,14,tailoring,'solid').scale.x=hips;
     rod(hip,s*.093*hips,-.039,0,s*.098*hips,-.245,.006,.005,bone);
   }
   let shin;
   if(sport){
     shin=(shorts?sectionMesh:clothSection)(knee,'calf',[[-.435,.031,.038],[-.365,.033,.041,-.004],[-.316,.036,.043,-.009],[-.247,.046,.054,-.013],
       [-.175,.055,.067,-.014],[-.118,.062,.073,-.013],[-.068,.055,.063,-.005],[0,.054,.055,.004],[.036,.042,.045,.004]
     ],shorts?skin:slacks,16,null,'solid');
     if(shorts)clothSection(knee,'sock',[[-.426,.034,.04],[-.299,.041,.049,-.008],[-.286,.042,.048,-.007]],bone,14,null,'knit').scale.x=hips;
   }else{
     const d=fit==='loose'?.014:0;
     shin=clothSection(knee,'trousers'+fit,[
       [-.431,.057+d,.07+d,.005,.72],[-.423,.061+d,.073+d,.006,.94],[-.399,.059+d,.068+d,.002,.85],[-.369,.054+d,.064+d,-.003],
       [-.342,.058+d,.065+d,-.008,.89],[-.237,.06+d,.069+d,-.013],[-.155,.063+d,.076+d,-.012],
       [-.088,.065+d,.076+d,-.01],[-.043,.061+d,.067+d,0,.85],[-.023,.065+d,.07+d,.002],[.002,.062+d,.065+d,.003,.91],[.042,.051+d,.055+d,0,.85]
     ],slacks,16,(q,a,v,c,j)=>{
       tailoring(q,a,v,c,j);
       const pressed=Math.max(0,c)**16;
       q.z+=pressed*.004;q.k*=1+.079*pressed-.074*Math.abs(v)**10;
     },legPattern);
     if(legPattern==='denim'&&id%2){
       clothSection(knee,'turned hem'+fit,[[-.426,.064+d,.076+d,.006,.76],[-.419,.066+d,.078+d,.006],[-.392,.064+d,.074+d,.004]],pigment(slacks,1.57),16,tailoring,'denim').scale.x=hips;
     }
   }
   shin.scale.x=hips;
   skinHinge(leg,shin,knee);
   const foot=group(ankle);
   foot.rotation.y=s*.079;
   if(bare){
     const instep=sectionMesh(foot,'bare foot'+s,[
       [-.063,.016,.016,.047,.77],[-.054,.029,.038,.043,.87],[-.026,.034,.048,.031,.98],
       [.003,.035,.057,.016,1],[.044,.034,.037,.028,1.02],[.083,.038,.027,.046],
       [.115,.045,.023,.057],[.135,.043,.017,.061],[.145,.027,.013,.062]
     ],skin,16,(q,a,v,c,j)=>{
       q.x+=s*(j===4?.005:0);q.k*=1-.18*Math.max(0,c);
     });
     instep.rotation.x=Math.PI/2;
     for(let i=0;i<5;i++){
       const size=i===0?.012:.009-.0007*i;
       ball(foot,s*[-.031,-.012,.004,.018,.031][i],-.068,.153-i*i*.0012,size,size,.024-i*.0023,skin);
     }
   }else{
     const toe=group(foot);
     toe.scale.set(lean?.932:1,1,lean?.926:1);
     const upperShoe=sectionMesh(toe,'upper shoe'+trainers,[
       [-.079,.049,.127,.054,.73],[-.067,.054,.134,.056,.9],[-.05,.056,.134,.057],[-.032,.052,.121,.047],[-.014,.048,.087,.017],[.02,.043,.055,-.003],[.044,.037,.043,-.005]
     ],shoe,16,(q,a,v,c,j)=>{
       q.y+=j*.005*Math.min(0,-c);
       q.k*=1-.11*Math.abs(v)**3;
       if(!trainers&&c>0){q.y-=j*.004*c;q.x*=1-.19*c*c}
     });
     if(!trainers)upperShoe.scale.x=.944;
     sectionMesh(toe,'sole'+trainers,[[-.083,.051,.134,.056,.8],[-.078,.055,.137,.056,.88],[-.061,.056,.136,.056]],trainers?bone:0x1a171d,16)
       .scale.x=trainers?1:.938;
     if(trainers)for(let k=0;k<3;k++){
       const z=.057+.015*k,y=.008-.007*k;
       rod(toe,-.024,y-.003,z+.006,.024,y+.002,z-.003,.0028,0xe2ddcf);
       rod(toe,.024,y-.003,z+.006,-.024,y+.002,z-.003,.0028,0xe2ddcf);
     }
   }
   const upper=group(torso,s*shoulder,vest?.471:.459,-.004),elbow=group(upper,0,-.299,0),hand=group(elbow,0,-.256,0);
   const bicep=(short?sectionMesh:clothSection)(upper,'upperarm'+(vest?'tank':short?'short':'long'),[
     [-.329,.024,.029],[-.308,.042,.043],[-.282,.046,.049],[-.24,.044,.051,.004],
     [-.192,.049,.058,.004],[-.127,.055,.065,.004],[-.08,.056,.067,-.005],[-.031,.064,.077,-.005],
     [.002,.063,.072],[.024,.058,.065],[.04,.043,.049],[.052,.024,.032],[.055,.008,.019]
   ].slice(0,short&&!vest?6:undefined),short?skin:fabric,16,short?null:tailoring,pattern);
   const sleeveSize=.34+.66*girth+(relaxed?.075:0);
   bicep.scale.set(short?.932*girth:1.04*sleeveSize,1,short?girth:sleeveSize);
   if(short&&!vest){
     const tee=clothSection(upper,'short sleeve',[[-.18,.067,.074],[-.169,.068,.075],[-.117,.065,.075],[-.058,.07,.084],[-.006,.068,.08],[.032,.054,.065],[.053,.037,.051],[.058,.006,.027]],fabric,16,tailoring,pattern);
     tee.scale.set(sleeveSize,1,sleeveSize);
     if(polo||sport)clothSection(upper,'piping',[[-.184,.068,.075],[-.181,.07,.077],[-.165,.071,.078]],polo?bone:contrast,16,null,'knit').scale.copy(tee.scale);
   }
   const wrist=sectionMesh(elbow,'forearm'+short+roll,[
     [-.266,.028,.03,.002],[-.23,.026,.032],[-.173,.029,.036,.001],[-.119,.037,.042,.001],[-.067,.045,.051],[-.02,.044,.051],[.019,.041,.041],[.04,.024,.028]
   ].slice(0,short?undefined:roll?5:3),skin,16);
   wrist.scale.set(girth,1,.42+.58*girth);
   let forearm=wrist;
   if(!short){
     const end=roll?-.106:-.232;
     const sleeve=clothSection(elbow,'sleeve'+roll,[
       [end,.045,.048,0,.84],[end+.012,.046,.052],[end+.036,.051,.056,0,.89],
       [end+.049,.051,.06,.003],[end+.061,.049,.057,0,.89],[-.019,.052,.057],[.007,.049,.053],[.039,.037,.043]
     ],fabric,16,tailoring,pattern);
     sleeve.scale.set(sleeveSize,1,sleeveSize);
     forearm=sleeve;
     const cuff=blazer?cotton:roll?pigment(fabric,1.38):facing;
     clothSection(elbow,'cuff'+roll,[[end-.015,.044,.049],[end-.01,.05,.055],[end+.023,.051,.057],[end+.027,.049,.055]],cuff,16,null,blazer?'solid':roll?'linen':'knit').scale.copy(sleeve.scale);
     if(blazer||shirted){
       for(let i=0;i<(blazer?3:1);i++)ball(elbow,s*(i===0?.051:.049)*sleeveSize,end+.004+.013*i,.003,.003,.005,.005,blazer&&i?contrast:metal);
     }
   }
   skinHinge(bicep,forearm,elbow);
   if(s===1&&!sport&&(office||id%4===0)){
     const y=short||roll?-.214:-.244;
     const watch=cyl(elbow,0,y,0,.036,.035,.024,belt,12);watch.scale.z*=1.22;
     ball(elbow,.036,y,0,.008,.018,.018,'steel');
     ball(elbow,.041,y,0,.006,.014,.014,0x2e3445);
   }
   const fingers=bindHand(hand,s);
   limbs.push({s,hip,knee,ankle,upper,elbow,hand,fingers});
 }
 // Leather shoulder bags are suspended from the torso rather than the hips.
 let satchel;
 if([22,25,30,66,88,90,93,94,95,98].includes(id)||id>137&&id%3===0){
   const hide=id%2?0x633928:0x332e34, seam=pigment(hide,1.66);
   panel(hide,[[.528,-.132,-.106],[.429,-.07,-.044],[.32,.007,.033],[.211,.104,.13],[.118,.151,.174]],1,.022);
   panel(seam,[[.528,-.13,-.127],[.429,-.068,-.065],[.32,.009,.012],[.211,.106,.109],[.118,.153,.156]],1,.024);
   const back=[[-.119,.511,.057],[-.122,.532,-.034],[-.064,.427,-.127],[.014,.333,-.129],[.137,.197,-.087],[.187,.095,-.153]];
   for(let i=1;i<back.length;i++)rod(chest,...back[i-1],...back[i],.009,hide);
   rod(chest,.16,.121,front(.16,.121)+.022,.194,.076,-.076,.011,hide);
   satchel=group(body,.191*hips,.133,-.147,.3);
   rounded(satchel,0,-.094,0,.106,.207,.243,hide);
   rounded(satchel,.048,-.054,0,.032,.113,.243,seam);
   rounded(satchel,.065,-.107,0,.012,.062,.041,hide);
   rounded(satchel,.074,-.096,0,.013,.022,.033,'bronze');
 }
 finish();
 return {name,role,root,body,torso,head,contact,limbs,stature,satchel,...portrait};
}
