// All times are minutes after 18:00 (one real second per minute at 1x).
// A reservation owns the car from opening at origin until closing at destination.
// The two doors use this same clock. Scrubbing reconstructs the trip directly.
const loadLead=3.96,unloadTail=3.14;
const climbTime=11.9,descentTime=11.24;
const callers=[
 ['Hyunwoo Cho','Café guest',0x51677c,0x373646,'side',0x2a2020],
 ['Yeojin Jung','Event coordinator',0xa7634b,0x272b38,'bob',0x2b1a1f],
 ['Haejin Kang','Visiting client',0x42536c,0x242432,'bun',0x4d2b23],
 ['Jiho Noh','Photo club member',0xe8e3d5,0x534333,'crop',0x1d1719],
 ['Eunsol Choi','Freelancer',0xe4c798,0x1e344e,'pony',0x3c2721],
 ['Jinsu Oh','Facilities manager',0x536680,0x2b344c,'side',0x484243],
 ['Jaewon Lee','Night technician',0x4b685f,0x29313c,'crop',0x31272a],
 ['Yeri Jang','Publishing assistant',0xc97645,0x373442,'bob',0x231b20]
];
function passengerSchedule(schedule,first){
 const arrive=(i,t,z=.5)=>schedule(first+i,0,6.92,6.47,180,'off').act(t,'wander')
   .go(t+4.08,6.91,1.427,168).go(t+5,7.32,z,90,'waiting');
 const leave=(p,t)=>p.go(t,7.3,4.31).go(t+2,7.19,6.58,0,'off');
 // Two colleagues ride together, then go their separate ways on the sixth floor.
 const p=arrive(0,24.07,.195).ride(34,43,5,'waiting',-.305)
   .go(48,4.32,.51,169,'check').hold(63).go(65,6.29,.44).go(68,6.813,3.364,8,'look')
   .hold(122).go(125,6.51,.47).go(128,3.72,.53,173,'check')
   .hold(209).go(211.9,7.319,.195,90,'waiting').ride(216,238,0,'waiting',-.305,[2,223,232]);
 leave(p,244);
 arrive(7,25.028,.805).ride(34,43,5,'waiting',.305)
   .go(47.6,6.797,2.068,23,'look').hold(101).go(105,7.181,-3.41).landing(106.4)
   .stair(106.4+5*descentTime,0).go(164,7.36,-3.45).go(171,7.32,6.48,0,'off');
 // The event coordinator checks rooms, picks up a colleague and visits the roof.
 const staff=schedule(first+1,5,5.53,.745,-160,'look').hold(47).go(49,7.21,.5,90,'waiting').ride(54,60,3)
   .go(64.4,6.81,-1.594,-67,'check').hold(90).go(94,6.756,2.756,152,'look')
   .hold(136).go(138,7.293,.5,90,'waiting').ride(143,151,6)
   .go(154.7,6.423,1.123,-76,'look').go(156.3,7.24,.5,90,'waiting').ride(161,171,1)
   .act(175,'waiting',90).ride(180,191,9)
   .go(196,7.012,3.366,4,'look').hold(247).go(250,6.51,-.32,-99,'look')
   .hold(279).go(281.6,7.27,.195,90,'waiting').ride(287,316,0,'waiting',-.305,[3,298,308]);
 leave(staff,322);
 leave(arrive(2,75.64).ride(84,94,6).go(97.9,6.454,1.455,-67,'look')
   .go(99.25,7.35,.5,90,'waiting').ride(104,114,0),120);
 schedule(first+3,9,2.113,3.763,-8,'look').hold(187.4).go(191.74,6.49,3.574)
   .go(195.41,7.32,.5,90,'waiting').ride(199,207,5).go(211.31,4.996,.43,175,'look')
   .hold(242).go(244,7.356,.5).go(247,7.32,-3.45).landing(248.3)
   .stair(248.3+5*descentTime,0).go(306,7.341,-3.45).go(313,7.344,6.53,0,'off');
 arrive(4,238.71).ride(247,256,5).go(261,4.17,.51,177,'look').hold(276)
   .go(279,7.24,.5).go(282,7.24,-3.45).landing(283.3).stair(283.3+5*descentTime,0)
   .go(340.9,7.26,-3.45).go(348,7.364,6.41,0,'off');
 leave(schedule(first+5,7,6.62,-2.321,-101,'check').hold(52).go(57,6.86,2.244,-21,'look')
   .hold(325).go(329,6.392,-2.431,-133,'check').hold(379).go(382,7.242,.5,90,'waiting')
   .ride(388,395,4).go(399.2,6.363,1.319,-63,'check').go(400.6,7.31,.5,90,'waiting')
   .ride(405,413,0),419);
 leave(arrive(6,412).ride(424,435,7).go(438.6,6.579,-.682,-72,'check')
   .go(440,7.28,.5,90,'waiting').ride(445,451,5)
   .go(454.7,6.615,-.495,-58,'check').go(456,7.29,.5,90,'waiting')
   .ride(461,469,0),475);
}
function liftTimetable(reservations){
 const trips=[];
 for(const leg of reservations.sort((a,b)=>a.start-b.start)){
   const last=trips.at(-1);
   if(last&&last.start===leg.start&&last.end===leg.end&&last.from===leg.from&&last.to===leg.to)continue;
   if(last&&last.end+unloadTail>=leg.start-loadLead)throw Error('Overlapping lift at '+leg.start);
   if(last&&last.to===leg.from&&leg.start-last.end<11){
     last.keepOpen=true;leg.alreadyOpen=true;
   }
   trips.push(leg);
 }
 function ride(from,to,u){
   // Linear cruise between two constant-acceleration ramps.
   const ramp=.235;
   const a=u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2;
   return {level:mix(from,to,a/(1-ramp)),open:0};
 }
 return t=>{
   let at=0,clock=0;
   for(const leg of trips){
     const {start,end,from,to}=leg;
     const origin=start-loadLead,finish=end+unloadTail;
     if(t<origin){
       const leave=Math.max(clock,origin-1.58*Math.abs(from-at)-1.1);
       if(at===from||t<=leave)return {level:at,open:leg.alreadyOpen?1:0};
       return ride(at,from,(t-leave)/(origin-leave));
     }
     if(t<start)return {level:from,open:(leg.alreadyOpen?1:smooth(t,origin,origin+.73))*(1-smooth(t,start-.81,start-.12))};
     if(t<end)return ride(from,to,(t-start)/(end-start));
     if(t<finish)return {level:to,open:smooth(t,end+.06,end+.75)*(leg.keepOpen?1:1-smooth(t,end+2.44,finish))};
     at=to;clock=finish;
   }
   return {level:at,open:0};
 };
}
