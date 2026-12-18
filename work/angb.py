import geo as g,numpy as np
for k,ref,f,cases in [(17,603,585,[(600,[(87,410),(129,399),(261,391),(349,365),(474,327)]),(601,[(218,411),(262,397),(392,385),(552,345)])]),(9,680,497,[(678,[(397,417),(426,411),(512,399),(575,379)])])]:
 g.init(k,ref,0,f)
 for i,pts in cases:
  g.info([i])
  pp=np.array([g.proj(i,x,y,g.T[i][2]+.75) for x,y in pts])
  d=np.diff(pp,axis=0);print(d,np.linalg.norm(d,axis=1),np.rad2deg(np.arctan2(d[:,1],d[:,0])))
