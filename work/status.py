import pycolmap as p, numpy as np, glob
for s in sorted(glob.glob('models/*')):
 r=p.Reconstruction(s);ids=sorted(int(i.name[:4]) for i in r.images.values())
 print(s,len(ids),ids[0],ids[-1],r.num_points3D(),round(r.cameras[1].focal_length,2),round(r.compute_mean_reprojection_error(),2))
