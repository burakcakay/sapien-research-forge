"""Sharp feasibility test with independent upper bounds on log gain products.

See proofs_agent/IDENTIFIABILITY_PROOFS.md, T7. Bounds are inputs, not inferred
from successful fitting. Dimension is unrestricted. No physical ontology is
certified, and a floating tolerance is not a statistical uncertainty model.
"""
from pathlib import Path
import json
import numpy as np
from operators import full_diagnostic


def bounded_gain_certificate(offdiagonal_logs, upper_log_products, tolerance=1e-9):
    l=np.asarray(offdiagonal_logs,dtype=float).copy()
    h=np.asarray(upper_log_products,dtype=float)
    if l.ndim != 2 or l.shape[0] != l.shape[1] or len(l)<2:
        raise ValueError('square complete offdiagonal observations required')
    if h.shape!=(len(l),) or not np.isfinite(h).all():
        raise ValueError('one finite independent log-product upper bound per node')
    mask=~np.eye(len(l),dtype=bool)
    if not np.isfinite(l[mask]).all():
        raise ValueError('all offdiagonal observations must be finite')
    np.fill_diagonal(l,h)
    diagnostic=full_diagnostic(l,tolerance)
    val,vec=np.linalg.eigh(diagnostic.gram)
    result={'compatible_with_tolerance':diagnostic.compatible_with_tolerance,
            'minimum_gram_eigenvalue':float(val[0]),
            'centered_skew_residual':diagnostic.skew_residual_max,
            'maximal_diagonal_realization_dimension':diagnostic.numerical_rank,
            'this_is_not_the_minimum_dimension_over_all_completions':True,
            'tolerance_is_numerical_not_statistical':True}
    if val[0] < -tolerance:
        v=vec[:,0]
        result['negative_witness']={'vector':v.tolist(),
                                    'sum':float(v.sum()),
                                    'quadratic_form':float(v@diagnostic.gram@v)}
    if diagnostic.compatible_with_tolerance:
        q=(l-l.T).mean(axis=1)
        result['log_receiver_gains']=((h+q)/2).tolist()
        result['log_source_gains']=((h-q)/2).tolist()
        select=val>tolerance
        result['coordinates']=(vec[:,select]*np.sqrt(val[select])).tolist()
    return result


def main():
    # Two calibrated one-dimensional anchors and three uncalibrated vertices.
    l=np.array([[0,-.5,0,0,0],[-.5,0,-.5,-.5,-.5],
                [0,-.5,np.nan,-.75,-.75],
                [0,-.5,-.75,np.nan,-.75],
                [0,-.5,-.75,-.75,np.nan]],dtype=float)
    records=[]
    for upper in [.75,1.,1.5,2.]:
        h=np.array([0.,0.,upper,upper,upper])
        result=bounded_gain_certificate(l,h)
        result['nonanchor_upper_log_product']=upper
        result['all_residual_pairwise_Cauchy_bounds_pass']=bool(upper>=.75)
        if upper < 1.5:assert not result['compatible_with_tolerance']
        else:assert result['compatible_with_tolerance']
        if result['compatible_with_tolerance']:
            x=np.asarray(result['coordinates'])
            a=np.asarray(result['log_receiver_gains']);b=np.asarray(result['log_source_gains'])
            d=((x[:,None]-x[None,:])**2).sum(axis=-1)
            model=a[:,None]+b[None,:]-d/2
            mask=~np.eye(len(l),dtype=bool)
            result['max_observed_log_reconstruction_error']=float(np.max(abs(model-l)[mask]))
            assert result['max_observed_log_reconstruction_error']<1e-9
        records.append(result)
    # Noise-free scalar envelope: R_off+tI PSD iff t>=3/2, pairwise needs only 3/4.
    result={'evidence':'VERIFIED_SYNTHETIC','exact_proof':'../proofs_agent/IDENTIFIABILITY_PROOFS.md#t7',
            'seed':None,'deterministic_construction':True,
            'pairwise_threshold':.75,'global_threshold':1.5,'records':records}
    out=Path(__file__).resolve().parent
    (out/'gain_bound_results.json').write_text(json.dumps(result,indent=2)+'\n')
    np.savez_compressed(out/'raw_gain_bounds.npz',observed_log_channel=l,
                        upper_log_products=np.array([[0,0,t,t,t] for t in [.75,1,1.5,2]]))
    print(json.dumps(result,indent=2))


if __name__=='__main__':main()
