import pycolmap as p
import os
db='sfm.db'
opt=p.FeatureExtractionOptions(num_threads=9)
opt.sift.peak_threshold=.0045
opt.sift.max_num_features=3400
p.extract_features(db,'frames',camera_mode=p.CameraMode.SINGLE,camera_model='SIMPLE_PINHOLE',reader_options=p.ImageReaderOptions(camera_params='765,288,512'),extraction_options=opt)
p.match_sequential(db,pairing_options=p.SequentialPairingOptions(overlap=6,quadratic_overlap=False),matching_options=p.FeatureMatchingOptions(num_threads=9))
print(p.IncrementalPipelineOptions())
os.makedirs('models',exist_ok=True)
opt=p.IncrementalPipelineOptions(num_threads=9,min_model_size=8,ba_global_max_num_iterations=20,ba_global_max_refinements=2)
opt.mapper.init_min_tri_angle=4
opt.mapper.init_min_num_inliers=50
opt.mapper.abs_pose_min_num_inliers=15
a=p.incremental_mapping(db,'frames','models',options=opt)
for k,r in a.items():print(k,r.summary())
