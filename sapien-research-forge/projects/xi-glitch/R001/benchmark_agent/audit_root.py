#!/usr/bin/env python3
"""Independent audit of the root implementation, without modifying it."""
from pathlib import Path
import hashlib
import importlib.util
import itertools
import json
import sys
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('xi_glitch_root_operators_audit',ROOT/'core/operators.py')
module=importlib.util.module_from_spec(spec)
sys.modules[spec.name]=module
spec.loader.exec_module(module)

rng=np.random.default_rng(202612070202)
checked=0
maximum_dense_projection_error=0.
maximum_normal_residual=0.
support_records=[]
for nr,nc in [(1,1),(2,2),(2,3),(3,3)]:
    all_edges=list(itertools.product(range(nr),range(nc)))
    for bits in range(1<<len(all_edges)):
        edges=[edge for k,edge in enumerate(all_edges) if (bits>>k)&1]
        q,meta=module.cycle_basis(nr,nc,edges)
        b=module.incidence(nr,nc,edges)
        # Actual integer multiplication; it is not merely an allclose check.
        annihilator=q@b.astype(np.int64)
        assert annihilator.nnz==0 or np.all(annihilator.data==0)
        bd=b.toarray()
        rank_b=0 if not len(edges) else np.linalg.matrix_rank(bd,tol=1e-10)
        rank_q=0 if q.shape[0]==0 else np.linalg.matrix_rank(q.toarray(),tol=1e-10)
        assert rank_b==meta['nuisance_rank']
        assert rank_q==meta['invariant_count']==len(edges)-rank_b
        if len(edges):
            y=rng.normal(size=len(edges))
            residual,diag=module.gain_residual(nr,nc,edges,y)
            expected=y-bd@np.linalg.lstsq(bd,y,rcond=None)[0]
            error=float(np.max(np.abs(residual-expected)))
            normal=float(np.max(np.abs(bd.T@residual)))
            maximum_dense_projection_error=max(maximum_dense_projection_error,error)
            maximum_normal_residual=max(maximum_normal_residual,normal)
            assert error<1e-10 and normal<1e-10
            assert diag['stop_code'] in (0,1,2)
        checked+=1
    support_records.append({'n_rows':nr,'n_cols':nc,'all_supports':1<<len(all_edges)})

# Independent direct positive C -> logarithm -> diagnostic check.
pos=rng.normal(size=(17,4))
d2=((pos[:,None]-pos[None,:])**2).sum(-1)
a=rng.normal(size=17);b=rng.normal(size=17)
c=np.exp(a[:,None]+b[None,:]-d2/2)
diagnostic=module.full_diagnostic(np.log(c))
assert diagnostic.compatible_with_tolerance
assert diagnostic.numerical_rank==4
channel_error=float(np.abs(diagnostic.squared_distances-d2).max())
assert channel_error<1e-12

# Two known couplings and fixed gains; independent observed-vector inputs.
edges=np.array([(i,j) for i in range(17) for j in range(17) if i!=j])
gain=a[:,None]+b[None,:]
lambda1=.4;lambda2=1.7
y1=gain-lambda1*d2/2;y2=gain-lambda2*d2/2
v1=y1[edges[:,0],edges[:,1]];v2=y2[edges[:,0],edges[:,1]]
estimate=module.two_scale_squared_distances(v1,v2,lambda1,lambda2)
two_scale_error=float(np.max(np.abs(estimate-d2[edges[:,0],edges[:,1]])))
assert two_scale_error<1e-12

# Drifting gains create a genuinely Euclidean alternative when dimension is free.
u=np.linspace(.1,.4,len(pos))
alternative=d2+u[:,None]+u[None,:]
np.fill_diagonal(alternative,0)
j=np.eye(len(pos))-np.ones((len(pos),len(pos)))/len(pos)
k_alt=-j@alternative@j/2
spectrum=np.linalg.eigvalsh(k_alt)
assert spectrum[0]>-1e-10
assert np.count_nonzero(spectrum>1e-9)==len(pos)-1
assert np.allclose(k_alt,j@(pos@pos.T+np.diag(u))@j,atol=1e-12)
drifted=gain+lambda1*(u[:,None]+u[None,:])/2-lambda1*alternative/2
mask=~np.eye(len(pos),dtype=bool)
drift_error=float(np.max(np.abs(drifted-y1)[mask]))
assert drift_error<1e-12

# Anchors are translated, skewed, and not a canonical orthonormal simplex.
anchors=np.array([[2.,-1.,.7],[2.8,-.7,.9],[1.9,.6,1.2],[2.4,-.2,2.6]])
anchor_points=np.vstack([anchors,rng.normal(size=(29,3))])
anchor_d2=((anchor_points[:,None]-anchor_points[None,:])**2).sum(-1)
alpha_anchor=rng.normal(size=len(anchor_points))
beta_anchor=rng.normal(size=len(anchor_points))
anchor_logs=alpha_anchor[:,None]+beta_anchor[None,:]-anchor_d2/2
recovered,estimated_h,anchor_info=module.calibrated_anchor_coordinates(
    anchor_logs[:4,:4],anchor_logs[:,:4],anchor_logs[:4,:])
recovered_distances=((recovered[:,None]-recovered[None,:])**2).sum(-1)
anchor_distance_error=float(np.max(np.abs(recovered_distances-anchor_d2)))
anchor_self_log_error=float(np.max(np.abs(estimated_h-np.diag(anchor_logs))))
assert anchor_distance_error<1e-11 and anchor_self_log_error<1e-11

def must_raise_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    raise AssertionError('Invalid input was not rejected')

validation={
    'fractional_edge_rejected':must_raise_value_error(lambda:module.incidence(2,2,[(.5,1)])),
    'nonfinite_scale_log_rejected':must_raise_value_error(lambda:module.two_scale_squared_distances([0.],[np.nan],.7,1.3)),
    'negative_scale_rejected':must_raise_value_error(lambda:module.two_scale_squared_distances([0.],[1.],-.7,1.3)),
    'incidence_integer_dtype':bool(np.issubdtype(module.incidence(2,2,[(0,1)]).dtype,np.integer)),
}

result={
    'evidence':'VERIFIED: independent finite exact-coefficient and floating-point implementation audit; general proofs are separate',
    'seed':202612070202,
    'root_operators_sha256':hashlib.sha256((ROOT/'core/operators.py').read_bytes()).hexdigest(),
    'root_verify_core_sha256':hashlib.sha256((ROOT/'core/verify_core.py').read_bytes()).hexdigest(),
    'all_supports_checked':checked,
    'support_families':support_records,
    'integer_annihilation_verified':True,
    'max_dense_LSQR_projection_discrepancy':maximum_dense_projection_error,
    'max_normal_equation_residual':maximum_normal_residual,
    'positive_channel_inverse_distance_error':channel_error,
    'two_scale_vector_reconstruction_error':two_scale_error,
    'drifting_gain_counterexample':{
        'distance_alternative_is_Euclidean':True,
        'dimension_original':4,
        'dimension_alternative':len(pos)-1,
        'eigenvalues':spectrum.tolist(),
        'offdiagonal_log_channel_error':drift_error,
        'scope':'Dimension unrestricted, diagonal unobserved, gains allowed to drift with coupling.',
    },
    'nonstandard_anchor_reconstruction':{
        'n':len(anchor_points),'known_maximum_dimension':3,
        'anchor_coordinates':anchors.tolist(),
        'max_all_pairs_squared_distance_error':anchor_distance_error,
        'max_reconstructed_self_log_error':anchor_self_log_error,
        'anchor_diagnostics':anchor_info,
        'scope':'Noiseless separable Gaussian model, dimension <=3, four affinely independent calibrated anchors.',
    },
    'fixed_API_validation_checks':validation,
    'minor_API_validation_limits':[
        'gain_residual depends on LSQR convergence diagnostics and caller-chosen numerical tolerance.',
        'full_diagnostic uses absolute numerical tolerance; it is not a noise model or statistical test.',
    ],
    'mathematical_or_algorithmic_bug_found':False,
}
p=Path(__file__).resolve().parent/'ROOT_AUDIT.json'
p.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
