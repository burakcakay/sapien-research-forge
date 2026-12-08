"""Sparse anchor reconstruction: linear storage, independent held-out edges."""
from pathlib import Path
import json,time
import numpy as np
from operators import calibrated_anchor_coordinates

ROOT=Path(__file__).resolve().parent
SEED=2026120702


def main():
    rng=np.random.default_rng(SEED)
    records=[];raw={}
    for n,d,last_axis in [(128,3,1.),(4096,8,1.),(4096,8,.001)]:
        x=rng.normal(size=(n,d))
        x[0]=0;x[1:d+1]=np.eye(d);x[d,d-1]=last_axis
        alpha=rng.uniform(-4,4,n);beta=rng.uniform(-4,4,n)
        dist=((x[:,None,:]-x[None,:d+1,:])**2).sum(axis=2)
        to_a=alpha[:,None]+beta[None,:d+1]-dist/2
        from_a=alpha[:d+1,None]+beta[None,:]-dist.T/2
        la=to_a[:d+1].copy()
        t=time.perf_counter()
        xhat,hhat,info=calibrated_anchor_coordinates(la,to_a,from_a)
        dt=time.perf_counter()-t
        # Match metric invariants, not arbitrary eigenbasis coordinates.
        sample_n=min(10000,n*(n-1))
        i=rng.integers(d+1,n,sample_n);j=rng.integers(d+1,n,sample_n)
        keep=i!=j;i,j=i[keep],j[keep]
        true_d=((x[i]-x[j])**2).sum(axis=1)
        inferred_d=((xhat[i]-xhat[j])**2).sum(axis=1)
        error=float(np.max(abs(inferred_d-true_d)))
        self_error=float(np.max(abs(hhat-alpha-beta)))
        # Directed gain difference is recovered from reciprocal anchor 0 edges.
        q=to_a[:,0]-from_a[0,:]
        estimated_alpha=(hhat+q)/2
        estimated_beta=(hhat-q)/2
        prediction=estimated_alpha[i]+estimated_beta[j]-inferred_d/2
        true_log=alpha[i]+beta[j]-true_d/2
        heldout_log_error=float(np.max(abs(prediction-true_log)))
        assert error < 1e-6 and heldout_log_error<1e-6 and self_error<1e-6
        # Spoke noise only; calibration block kept exact. Bound |log noise|<=epsilon.
        eps=1e-4
        e_to=rng.uniform(-eps,eps,to_a.shape);e_from=rng.uniform(-eps,eps,from_a.shape)
        e_to[:d+1]=0;e_from[:,:d+1]=0
        xn,hn,_=calibrated_anchor_coordinates(la,to_a+e_to,from_a+e_from)
        position_error=np.linalg.norm(xn-xhat,axis=1)
        bound=2*np.sqrt(d)*eps/last_axis
        assert position_error.max()<=bound+1e-8
        tag=f'n{n}_d{d}_axis{last_axis:g}'
        records.append({'case':tag,'n':n,'d':d,'known_diagonals':d+1,
                        'unique_log_measurements':2*n*(d+1)-(d+1)**2,
                        'all_matrix_entries':n*n,
                        'seconds_for_coordinate_operator':dt,
                        'max_heldout_squared_distance_error':error,
                        'max_reconstructed_log_self_channel_error':self_error,
                        'max_heldout_log_prediction_error':heldout_log_error,
                        'heldout_distinct_pairs_count':int(len(i)),
                        'spoke_noise_bound':eps,'position_error_bound':float(bound),
                        'max_position_error_observed':float(position_error.max()),
                        'mean_position_error_observed':float(position_error.mean()),**info})
        raw.update({tag+'_x':x,tag+'_alpha':alpha,tag+'_beta':beta,
                    tag+'_to_anchors':to_a,tag+'_from_anchors':from_a,
                    tag+'_noise_to':e_to,tag+'_noise_from':e_from,
                    tag+'_test_i':i,tag+'_test_j':j})
    np.savez_compressed(ROOT/'raw_anchors.npz',**raw)
    result={'seed':SEED,'synthetic_only':True,'dimension_bound_assumed_not_inferred':True,
            'noise_bound_requires_exact_anchor_calibration':True,'records':records}
    (ROOT/'anchor_results.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))


if __name__=='__main__':main()
