"""Fit and bind wardrobe meshes. Coordinates are in metres relative to hips.
Bone slots 0 and 1 = hips and spine. Each side then has thigh, knee, ankle,
shoulder, elbow and wrist. Hands are attached independently for prop grips."""
from cast import *

def michelle(pack):
 a=Source('Michelle')
 original=a.pos.copy()
 x,y,z=original.T
 ax=np.abs(x); side=np.sign(x)
 # Rebase the T-pose at the two femoral joints. Preserve the source blend
 # weights along the deltoids, elbows and knees. The game articulates fingers.
 w=np.zeros((len(y),14))
 lookup=np.zeros(65,int)
 lookup[1:8]=1;lookup[31]=1
 for j,arm,leg in [(2,32,60),(8,8,55)]:
  lookup[arm:arm+23]=j+5
  lookup[arm:arm+2]=[j+3,j+4]
  lookup[leg:leg+5]=[j,j+1,j+2,j+2,j+2]
 for k in range(4):w[np.arange(len(y)),lookup[a.a['JOINTS_0'][:,k]]]+=a.a['WEIGHTS_0'][:,k]
 # Reduce the original balloon trouser silhouette and lengthen the torso.
 b=smooth(y,1.09,1.18)
 ar=smooth(ax,.102,.178)*smooth(y,1.12,1.21)
 tx=np.interp(ax,[0,.1024,.3444,.5603,.73],[0,.164,.463,.719,.89])
 ty=np.interp(y,[0,.115,.5773,.9381,1.08,1.275,1.348],[-.944,-.861,-.436,0,.19,.462,.579])
 px=side*(ax*(.96+.42*b)+.006*(1-b))
 px=px*(1-ar)+side*tx*ar
 py=ty*(1-ar)+(.462+(y-1.272)*1.27)*ar
 pz=(z+.006)*(1.02+b*.091+ar*.125)
 # Ease the original cartoon proportions towards an adult athlete.
 waist=smooth(y,.936,1.05)*(1-smooth(y,1.08,1.218))
 px*=1+.59*waist
 pz*=1+.27*waist
 pz-=smooth(z,.028,.115)*.036*smooth(y,1.134,1.2)
 hem=smooth(y,.13,.307)*(1-smooth(y,.37,.79))
 px+=(.096*side-px)*hem*.46
 pz*=1-.41*hem
 px-=.017*side*(1-smooth(y,.2,.59))
 pz*=1-.144*(1-smooth(y,.08,.176))
 # Weight out the protruding arms of the sunglasses and the two hair plaits.
 keep=(y<1.318)&((y<1.212)|(ax>.153)|(z>-.09))&(ax<.567)
 keep&=~((y>1.296)&(ax>.038)&(ax<.09)&(z<-.016))
 keep&=a.a['WEIGHTS_0'][np.arange(len(y)),np.argmax(a.a['WEIGHTS_0'],axis=1)]>0
 keep&=~np.any((a.a['JOINTS_0']==5)&(a.a['WEIGHTS_0']>.5),axis=1)
 faces=a.faces[keep[a.faces].all(1)]
 pos=np.stack((px,py,pz),1)
 pack.mesh('studio',a,pos,a.normal,a.uv,faces,24000,{'tpose':True,'shoulder':.164,'hips':.09},w)

# Measure the arm centre at shoulder, elbow and wrist in an A pose. Arms
# are straightened around the common skeleton, retaining the source folds.
def clothes(pack,key,stem,arcs,female,thigh,shift):
 a=Source(stem)
 scale=1.77/np.ptp(a.pos[:,1])
 xyz=(a.pos-[0,a.pos[:,1].min(),0])*scale
 x,y,z=xyz.T
 ax=np.abs(x)
 side=np.sign(x)
 w=np.zeros((len(x),14))
 sx=.155 if female else .181
 hip=.09 if female else .097
 px=x.copy();py=y-.94;pz=z.copy()
 # Follow the centres of the arm and legs with separate curves. Make
 # distances at the shoulders match the actual room-space arm solver.
 heights,centers,depths,division=np.array(arcs).T
 cx=np.interp(y,heights,centers)
 cz=np.interp(y,heights,depths)
 split=np.interp(y,heights,division)
 arm=smooth(ax-split,-.016,.016)*smooth(y,.65,.722)*(1-smooth(y,1.43,1.505))
 dist=np.hypot(ax-cx,z-cz)
 arm*=1-smooth(dist,.091,.13)
 arm=np.where((y<1.14)&(y>.688)&(ax>=split),1,arm)
 w[:,1]=smooth(y,.93,1.19)*(1-arm)
 upper=1-smooth(y,1.071,1.206)
 hand=1-smooth(y,.875,.927)
 leg=(1-smooth(y,.824,.986))*(1-arm)
 foot=1-smooth(y,.075,.16)
 shin=1-smooth(y,.44,.575)
 for j,sign in [(2,-1),(8,1)]:
  l=leg*(side==sign)
  k=arm*(side==sign)
  w[:,j]=l*(1-shin)
  w[:,j+1]=l*(shin-foot)
  w[:,j+2]=l*foot
  w[:,j+3]=k*(1-upper)
  w[:,j+4]=k*(upper-hand)
  w[:,j+5]=k*hand
 w[:,0]=np.maximum(0,1-w.sum(1))
 px-=side*leg*np.clip((np.interp(y,[.06,.45,.87],thigh)-hip),-.022,.093)*smooth(ax,.005,.053)
 pz+=np.interp(y,[0,.13,.5,.92,1.26,1.4,1.525],shift)
 # Realign stance and shoulders. Retain enough overlap at the wrist to
 # keep a continuous cuff when the hand turns toward a cup.
 t=smooth(y,1.25,1.417)
 taper=1-.344*(1-smooth(y,.901,1.083))
 px=px*(1-arm)+side*((ax-cx)*taper+sx+.014*smooth(y,.92,1.07)*(1-t))*arm
 py=py*(1-arm)+np.interp(y,[.7,.885,1.14,1.405,1.51],[-.27,-.106,.16,.459,.556])*arm
 pz=pz*(1-arm)+((z-cz)*taper-.004)*arm
 # Nip the base of the neck to keep the common collar joint free to turn.
 neck=smooth(py,.48,.56)
 shrink=np.minimum(1,.048/np.maximum(.0001,np.hypot(px,pz)))
 px*=1+neck*(shrink-1)
 pz*=1+neck*(shrink-1)
 keep=(py<.566)&~((arm>.46)&(py<-.124))
 faces=a.faces[keep[a.faces].all(1)]
 pos=np.stack((px,py,pz),1)
 pack.mesh(key,a,pos,a.normal,a.uv,faces,24000,{'shoulder':sx,'hips':hip},w)

if __name__=='__main__':
 pack=Pack()
 michelle(pack)
 clothes(pack,'sweater','woman-in-casual-clothes',
  [[.7,.302,-.021,.229],[.88,.299,-.024,.228],[1.03,.269,-.023,.208],[1.17,.22,-.026,.166],[1.26,.201,-.034,.158],[1.345,.183,-.037,.145],[1.436,.155,-.034,.128]],True,[.102,.108,.095],[.04,.046,.033,.016,.003,.022,.028])
 clothes(pack,'tee','man-in-casual-clothes',
  [[.67,.294,.039,.218],[.89,.289,.01,.22],[1.04,.269,-.036,.208],[1.187,.237,-.052,.181],[1.303,.218,-.069,.171],[1.43,.185,-.068,.152]],False,[.133,.122,.096],[.048,.065,.043,.011,.02,.039,.032])
 clothes(pack,'track','man-in-gym-clothes',
  [[.69,.298,.039,.233],[.9,.313,.01,.239],[1.04,.289,-.042,.228],[1.18,.259,-.059,.185],[1.265,.227,-.056,.174],[1.407,.19,-.048,.16]],False,[.173,.139,.097],[.05,.063,.029,.013,.002,.032,.029])
 pack.write('outfits.pack')
