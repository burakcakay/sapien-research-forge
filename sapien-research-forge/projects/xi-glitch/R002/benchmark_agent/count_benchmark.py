#!/usr/bin/env python3
"""Finite Poisson-count experiments with simultaneous honest box certificates.

No pseudocounts. Original positive C values are intensity parameters, not
automatically probabilities. All observations are synthetic.
"""
from __future__ import annotations
from pathlib import Path
import csv
import hashlib
import itertools
import json
import platform
import time
import numpy as np
import scipy
from scipy.stats import poisson
from poisson_intervals import (poisson_log_box, intersect_self_calibration,
                               linear_box_range)

HERE=Path(__file__).resolve().parent
SEED=2026120802
GLOBAL_ALPHA=.05
BUDGETS=[1.,30.,300.,3000.]
REPLICATES=2
CONFIGURATIONS=[(8,3),(24,4)]
MODELS=['valid_gaussian','symmetric_violation','directed_cycle_violation']
SUPPORTS=['complete','offdiagonal','sparse_reciprocal','tree_reciprocal']
NRUNS=len(CONFIGURATIONS)*len(MODELS)*len(SUPPORTS)*len(BUDGETS)*REPLICATES


def center(a):
    return a-a.mean(0,keepdims=True)-a.mean(1,keepdims=True)+a.mean()


def json_safe(value):
    if isinstance(value,dict): return {k:json_safe(v) for k,v in value.items()}
    if isinstance(value,(list,tuple)): return [json_safe(v) for v in value]
    if isinstance(value,np.ndarray): return json_safe(value.tolist())
    if isinstance(value,(float,np.floating)):
        return float(value) if np.isfinite(value) else ('+infinity' if value>0 else '-infinity')
    if isinstance(value,np.integer): return int(value)
    if isinstance(value,np.bool_): return bool(value)
    return value


def triple_cycle_certificate(lower,upper,mask):
    """Check every observed reciprocal triangle; an interval excludes zero."""
    n=len(lower);best=None;tested=0
    for i,j,k in itertools.combinations(range(n),3):
        plus=[(i,j),(j,k),(k,i)];minus=[(j,i),(k,j),(i,k)]
        if not all(mask[a,b] for a,b in plus+minus): continue
        tested+=1
        low=sum(lower[a,b] for a,b in plus)-sum(upper[a,b] for a,b in minus)
        high=sum(upper[a,b] for a,b in plus)-sum(lower[a,b] for a,b in minus)
        margin=max(low,-high)
        if best is None or margin>best['margin']:
            best={'triangle':[i,j,k],'lower':float(low),'upper':float(high),'margin':float(margin)}
    reject=best is not None and best['margin']>1e-10
    return {'status':'REJECT_CYCLE' if reject else 'INCONCLUSIVE',
            'tested_triangles':tested,'best':best}


def psd_box_certificate(lower,upper,log_mle,mask):
    """Honest but incomplete PSD-witness baseline.

    Select eigenvector witnesses from finite estimates, then verify their
    worst-case value over the whole confidence box. Data-dependent witness
    selection is safe on the simultaneous-coverage event. Integer centered
    witnesses avoid an approximate zero-sum assumption.
    """
    n=len(lower)
    if (lower>upper).any():
        return {'status':'CALIBRATION_CONFLICT','tested_witnesses':0,'best':None}
    point=log_mle.copy()
    for i in range(n):
        if np.isfinite(lower[i,i]) and np.isfinite(upper[i,i]):
            point[i,i]=(lower[i,i]+upper[i,i])/2
    # Full support plus all observed 3-cliques; incomplete candidates are skipped.
    subsets=[tuple(range(n))]
    subsets += [s for s in itertools.combinations(range(n),3)
                if all(mask[i,j] for i,j in itertools.permutations(s,2))]
    tested=0;best=None
    for subset in subsets:
        ix=np.ix_(subset,subset)
        p=point[ix]
        if not np.isfinite(p).all(): continue
        k=center((p+p.T)/2)
        eig,vec=np.linalg.eigh(k)
        direction=vec[:,0]
        # Avoid the always-present zero-sum null direction if all eigenvalues >=0.
        if eig[0]>=-1e-12: continue
        q=np.rint(4096*direction).astype(np.int64)
        q[-1]=-int(q[:-1].sum())
        if not np.any(q): continue
        assert int(q.sum())==0
        coefficient=np.outer(q,q)
        norm2=int(q@q)
        low,high=linear_box_range(coefficient,lower[ix],upper[ix])
        high/=norm2;low/=norm2
        tested+=1
        if best is None or high<best['upper_quadratic_value']:
            best={'support':list(subset),'integer_centered_witness':q.tolist(),
                  'normalization':norm2,'lower_quadratic_value':low,
                  'upper_quadratic_value':high}
    reject=best is not None and best['upper_quadratic_value'] < -1e-10
    return {'status':'REJECT_GEOMETRY' if reject else 'INCONCLUSIVE',
            'tested_witnesses':tested,'best':best}


def naive_mds(counts,exposure,mask):
    if not mask.all():
        return {'status':'UNDEFINED_MISSING_CELLS','minimum_eigenvalue':None,'positive_rank':None}
    if np.any(counts==0):
        return {'status':'UNDEFINED_ZERO_COUNTS','minimum_eigenvalue':None,'positive_rank':None}
    l=np.log(counts/exposure)
    k=center((l+l.T)/2)
    spectrum=np.linalg.eigvalsh(k)
    return {'status':'COMPUTED_WITHOUT_STATISTICAL_CERTIFICATION',
            'minimum_eigenvalue':float(spectrum[0]),
            'positive_rank':int(np.count_nonzero(spectrum>1e-9)),
            'negative_rank':int(np.count_nonzero(spectrum < -1e-9))}


def main():
    start=time.perf_counter()
    rng=np.random.default_rng(SEED)
    raw={};results=[];flat=[];truth_records={}
    per_dataset_alpha=GLOBAL_ALPHA/NRUNS
    for n,d in CONFIGURATIONS:
        x=rng.normal(0,.55/np.sqrt(d),(n,d))
        alpha=rng.uniform(-.6,.6,n);beta=rng.uniform(-.6,.6,n)
        d2=((x[:,None]-x[None,:])**2).sum(-1)
        base_l=alpha[:,None]+beta[None,:]-d2/2
        _,_,vt=np.linalg.svd(np.column_stack([np.ones(n),x]).T,full_matrices=True)
        null_direction=vt[-1]
        symmetric=base_l-1.5*np.outer(null_direction,null_direction)
        directed=base_l.copy()
        for i,j in [(0,1),(1,2),(2,0)]:
            directed[i,j]+=.45;directed[j,i]-=.45
        models=dict(zip(MODELS,[base_l,symmetric,directed]))
        complete=np.ones((n,n),bool)
        offdiag=~np.eye(n,dtype=bool)
        tree=np.zeros((n,n),bool)
        tree[np.arange(n-1),np.arange(1,n)]=True;tree|=tree.T
        sparse=tree.copy()
        random_edges=np.triu(rng.uniform(size=(n,n))<.25,1)
        sparse|=random_edges|random_edges.T
        sparse[0,2]=True;sparse[2,0]=True
        masks=dict(zip(SUPPORTS,[complete,offdiag,sparse,tree]))
        relative_exposure=rng.uniform(.5,1.5,(n,n))
        raw[f'n{n}_positions']=x;raw[f'n{n}_alpha']=alpha;raw[f'n{n}_beta']=beta
        raw[f'n{n}_null_direction']=null_direction
        for model_name,l in models.items():
            model_id=f'n{n}_{model_name}'
            c=np.exp(l)
            raw[f'{model_id}_true_logC']=l;raw[f'{model_id}_true_C']=c
            gram=center((l+l.T)/2)
            circulation=(l[0,1]-l[1,0])+(l[1,2]-l[2,1])+(l[2,0]-l[0,2])
            truth_records[model_id]={
                'n':n,'generating_coordinate_dimension':d,
                'minimal_symmetric_gram_eigenvalue':float(np.linalg.eigvalsh(gram)[0]),
                'reciprocal_triangle_012':float(circulation),
                'member_of_full_gaussian_family':model_name=='valid_gaussian',
            }
            for support_name,mask in masks.items():
                for budget in BUDGETS:
                    exposure=budget*relative_exposure*mask
                    for replicate in range(REPLICATES):
                        run_id=f'{model_id}_{support_name}_b{int(budget)}_r{replicate}'
                        counts=np.full((n,n),-1,dtype=np.int64)
                        counts[mask]=rng.poisson(exposure[mask]*c[mask])
                        box=poisson_log_box(counts,exposure,mask,per_dataset_alpha)
                        point=np.full((n,n),np.nan)
                        positive=mask&(counts>0)
                        point[positive]=np.log(counts[positive]/exposure[positive])
                        raw[f'{run_id}_counts']=counts;raw[f'{run_id}_exposure']=exposure
                        raw[f'{run_id}_mask']=mask;raw[f'{run_id}_lower_log']=box.lower_log
                        raw[f'{run_id}_upper_log']=box.upper_log
                        covered=bool(np.all((l[mask]>=box.lower_log[mask])&(l[mask]<=box.upper_log[mask])))
                        naive=naive_mds(counts,exposure,mask)
                        cycle=triple_cycle_certificate(box.lower_log,box.upper_log,mask)
                        calibrations={}
                        for width in [None,1.,.1,0.]:
                            label='unbounded' if width is None else f'halfwidth_{width:g}'
                            if width is None:
                                low,high=intersect_self_calibration(box)
                            else:
                                # Deterministic external calibration premise, not
                                # an interval estimated from the same counts.
                                midpoint=np.diag(l)+.37*width*np.sin(np.arange(n))
                                self_lower=midpoint-width;self_upper=midpoint+width
                                assert np.all((np.diag(l)>=self_lower)&(np.diag(l)<=self_upper))
                                raw[f'{model_id}_{label}_self_lower']=self_lower
                                raw[f'{model_id}_{label}_self_upper']=self_upper
                                low,high=intersect_self_calibration(box,self_lower,self_upper)
                            geom=psd_box_certificate(low,high,point,mask)
                            calibrations[label]=geom
                            status='REJECT_CYCLE' if cycle['status']=='REJECT_CYCLE' else geom['status']
                            if model_name=='valid_gaussian' and covered:
                                assert status not in ('REJECT_CYCLE','REJECT_GEOMETRY','CALIBRATION_CONFLICT')
                            flat.append({
                                'run_id':run_id,'n':n,'model':model_name,'support':support_name,
                                'exposure_multiplier':budget,'replicate':replicate,
                                'observed_cells':box.observed_cells,'zero_counts':box.zero_counts,
                                'alpha_dataset':per_dataset_alpha,'alpha_per_cell':box.per_cell_error,
                                'self_calibration':label,'status':status,
                                'cycle_margin':None if cycle['best'] is None else cycle['best']['margin'],
                                'geometry_upper_quadratic':None if geom['best'] is None else geom['best']['upper_quadratic_value'],
                                'naive_mds_status':naive['status'],
                                'naive_minimum_eigenvalue':naive['minimum_eigenvalue'],
                                'naive_positive_rank':naive['positive_rank'],
                                'simultaneous_box_covers_truth':covered,
                            })
                        results.append({
                            'run_id':run_id,'n':n,'d_generating':d,'model':model_name,
                            'support':support_name,'exposure_multiplier':budget,'replicate':replicate,
                            'observed_cells':box.observed_cells,'zero_counts':box.zero_counts,
                            'total_observed_counts':int(counts[mask].sum()),
                            'expected_total_counts':float((exposure[mask]*c[mask]).sum()),
                            'alpha_dataset':per_dataset_alpha,'alpha_per_cell':box.per_cell_error,
                            'simultaneous_box_covers_truth':covered,'naive_mds':naive,
                            'cycle_certificate':cycle,'geometry_certificates':calibrations,
                        })
    np.savez_compressed(HERE/'count_raw_data.npz',**raw)
    with (HERE/'count_results.csv').open('w',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(flat[0]));w.writeheader();w.writerows(flat)
    report={
        'evidence':'VERIFIED: synthetic fixed-design finite-count benchmark; conditional mathematical confidence guarantees are proved separately',
        'seed':SEED,'rng':'NumPy default_rng PCG64','global_family_error':GLOBAL_ALPHA,
        'predeclared_datasets':NRUNS,'datasets_generated':len(results),
        'error_allocation':'alpha_dataset=0.05/192; alpha_cell=alpha_dataset/number_of_observed_cells. Sum over every predeclared dataset and cell is <=0.05.',
        'dependence':'Generator uses independent Poisson draws; the union-bound confidence guarantee only needs each stated marginal Poisson distribution, not cross-cell independence.',
        'zero_count_handling':'Observed zero means rate lower=0 and log lower=-infinity; never pseudocount or clipping. Unobserved count=-1 is a storage sentinel, excluded by mask.',
        'calibration':'Bounds on self log gains are deterministic external calibration premises with guaranteed containment in the synthetic generator. They are not learned from counts. A stochastic calibration would require its own error allocation.',
        'inconclusive_is_not_acceptance':True,
        'numerics':'Float64 SciPy chi-square quantiles and robust-margin numerical witnesses, not formally rounded arithmetic certificates.',
        'truth':truth_records,'results':results,
        'runtime':{'seconds':time.perf_counter()-start,'python':platform.python_version(),
                   'numpy':np.__version__,'scipy':scipy.__version__,'gpu_used':False},
        'raw_data_sha256':hashlib.sha256((HERE/'count_raw_data.npz').read_bytes()).hexdigest(),
    }
    assert len(results)==NRUNS
    (HERE/'count_results.json').write_text(json.dumps(json_safe(report),indent=2,allow_nan=False)+'\n')
    selected=[r for r in flat if r['n']==8 and r['replicate']==0 and r['support'] in ['complete','offdiagonal'] and r['self_calibration'] in ['unbounded','halfwidth_0.1']]
    print(json.dumps(json_safe({'runtime':report['runtime'],'datasets':len(results),'truth':truth_records,'selected_complete_and_missing_diagonal_cases':selected}),indent=2,allow_nan=False))


if __name__=='__main__':
    main()
