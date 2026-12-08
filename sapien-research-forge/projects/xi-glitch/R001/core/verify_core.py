"""Executable checks of general theorem identities; not proofs by sampling."""
from pathlib import Path
import json, platform, time
import numpy as np
from operators import (cycle_basis, incidence, gain_residual, full_diagnostic,
                       two_scale_squared_distances)

ROOT=Path(__file__).resolve().parent
SEED=2026120701


def main():
    start=time.perf_counter()
    rng=np.random.default_rng(SEED)
    records=[]
    raw={}
    for n,m in [(8,15),(16,60),(64,500),(256,4096)]:
        # Include a spanning tree, then add arbitrary distinct measurements.
        edges=list(dict.fromkeys([(0,j) for j in range(n)]+[(i,0) for i in range(1,n)]))
        available=[(i,j) for i in range(n) for j in range(n) if (i,j) not in set(edges)]
        if m>len(edges):
            chosen=rng.choice(len(available),m-len(edges),replace=False)
            edges += [available[k] for k in chosen]
        q,meta=cycle_basis(n,n,edges)
        b=incidence(n,n,edges)
        annihilation=q@b
        exact_annihilation=bool(annihilation.nnz==0 or np.max(abs(annihilation.data))==0)
        assert exact_annihilation
        x=rng.normal(size=(n, min(5,n-1)))
        d2=((x[:,None]-x[None,:])**2).sum(axis=-1)
        y=np.array([-d2[i,j]/2 for i,j in edges])
        nuisance=b@rng.normal(size=2*n)
        gauge_error=float(np.max(abs(q@y-q@(y+nuisance)),initial=0))
        residual,diag=gain_residual(n,n,edges,y)
        residual2,diag2=gain_residual(n,n,edges,y+nuisance)
        residual_error=float(np.max(abs(residual-residual2),initial=0))
        assert gauge_error<1e-10 and residual_error<1e-8
        assert meta['invariant_count']==q.shape[0]
        if n==8:
            assert q.shape[0]==0
        records.append({'n':n,**meta,'exact_annihilation':exact_annihilation,
                        'gauge_invariant_error':gauge_error,
                        'projection_invariance_error':residual_error,
                        'lsqr':diag,'lsqr_shifted':diag2})
        raw[f'edges_{n}']=np.array(edges)
        raw[f'values_{n}']=y
        raw[f'nuisance_{n}']=nuisance
    # A negative control invisible to a distance-only PSD diagnostic.
    x=np.array([[0.,0.],[1.,0.],[0.,1.]])
    d2=((x[:,None]-x[None,:])**2).sum(axis=-1)
    l=-d2/2
    clean=full_diagnostic(l)
    broken=l.copy();broken[0,1]+=.5;broken[1,0]-=.5
    bad=full_diagnostic(broken)
    assert clean.compatible_with_tolerance
    assert not bad.compatible_with_tolerance
    assert np.max(abs(clean.gram-bad.gram))<1e-12
    # Stable gains across two known coupling scales identify missing-diagonal distances.
    n=32;x=rng.normal(size=(n,4));d2=((x[:,None]-x[None,:])**2).sum(axis=-1)
    gain=rng.normal(size=n)[:,None]+rng.normal(size=n)[None,:]
    scales=np.array([.7,1.3,2.5])
    logs=np.array([gain-s*d2/2 for s in scales])
    estimate=two_scale_squared_distances(logs[0],logs[2],scales[0],scales[2])
    mask=~np.eye(n,dtype=bool)
    scale_error=float(np.max(abs(estimate-d2)[mask]))
    predicted=logs[0]+(scales[1]-scales[0])/(scales[2]-scales[0])*(logs[2]-logs[0])
    prediction_error=float(np.max(abs(predicted-logs[1])[mask]))
    assert scale_error<1e-10 and prediction_error<1e-10
    # Counterexample: scale-dependent row/column gain drift exactly mimics geometry.
    u=np.linspace(.1,.4,n)
    alternative=d2+u[:,None]+u[None,:];np.fill_diagonal(alternative,0)
    drifted=np.array([gain+s*(u[:,None]+u[None,:])/2-s*alternative/2 for s in scales])
    drift_error=float(np.max(abs(drifted-logs)[:,mask]))
    assert drift_error<1e-10
    raw.update(scale_positions=x,scales=scales,scale_logs=logs,scale_gain= gain,
               scale_drift_u=u,scale_alternative_D2=alternative)
    np.savez_compressed(ROOT/'raw_core.npz',**raw)
    result={'seed':SEED,'python':platform.python_version(),'numpy':np.__version__,
            'sparse_quotient':records,
            'full_model_negative_control':{'PSD_distance_diagnostic_passes':bad.minimum_eigenvalue>=-1e-9,
                                          'full_model_compatible':bad.compatible_with_tolerance,
                                          'skew_centered_max':bad.skew_residual_max,
                                          'eigenvalues':bad.eigenvalues.tolist()},
            'two_scale':{'n':n,'d':4,'scales':scales.tolist(),'reconstruction_error':scale_error,
                         'held_out_middle_scale_error':prediction_error,
                         'drifting_gain_counterexample_error':drift_error},
            'elapsed_seconds':time.perf_counter()-start}
    (ROOT/'results.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))


if __name__=='__main__':
    main()
