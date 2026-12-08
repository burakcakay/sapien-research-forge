"""Deterministic synthetic evidence for the rational count-to-cone operator."""
from pathlib import Path
from fractions import Fraction as F
import hashlib
import json
import math
import sys
import time
import numpy as np

from certified_poisson import certify,path_stress,exact_dual_check

HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE.parent/'benchmark_agent'))
from poisson_intervals import poisson_log_box


def box_score(weights,box,h):
    w=np.asarray(weights,float)
    total=float(np.dot(np.diag(w),h))
    for i in range(len(w)):
        for j in range(len(w)):
            if i==j or w[i,j]==0:
                continue
            endpoint=box.upper_log[i,j] if w[i,j]>0 else box.lower_log[i,j]
            if not math.isfinite(endpoint):
                return math.inf
            total+=w[i,j]*endpoint
    return total


def main():
    plan_bytes=(HERE/'experiment_plan.json').read_bytes()
    plan=json.loads(plan_bytes)
    rng=np.random.default_rng(plan['seed'])
    alpha=F(plan['stream_alpha'])
    budgets=plan['cumulative_exposure_per_observed_cell']
    cycles=[(0,1),(1,2),(2,3),(0,3)]
    mask4=np.zeros((4,4),bool)
    bad4=np.zeros((4,4));good4=np.zeros((4,4))
    for i,j in cycles:
        mask4[i,j]=mask4[j,i]=True
        bad4[i,j]=bad4[j,i]=-.5 if j-i==1 else -6
        good4[i,j]=good4[j,i]=-(i-j)**2/2
    mask3=~np.eye(3,dtype=bool)
    skew=np.zeros((3,3));skew_w=[[F(0) for _ in range(3)] for _ in range(3)]
    one=np.zeros((3,3),bool);one_log=np.zeros((3,3));one_w=np.eye(3,dtype=int).tolist()
    for i,j in [(0,1),(1,2),(2,0)]:
        skew[i,j]=.5;skew[j,i]=-.5
        skew_w[i][j]=F(-1);skew_w[j][i]=F(1)
        one[i,j]=True;one_log[i,j]=.5;one_w[i][j]=-1
    configs=[
        ('four_cycle_incompatible_H0',mask4,bad4,path_stress(4),[0]*4),
        ('four_cycle_valid_H0',mask4,good4,path_stress(4),[0]*4),
        ('directed_cycle_incompatible_unbounded_gains',mask3,skew,skew_w,[None]*3),
        ('one_way_cycle_incompatible_H0',one,one_log,one_w,[0]*3)]
    raw={};records=[];start=time.perf_counter()
    for name,mask,ell,w,h in configs:
        exact_dual_check(w)
        counts=np.zeros_like(ell,dtype=np.int64);previous=0
        for budget in budgets:
            increment=rng.poisson((budget-previous)*mask*np.exp(ell))
            counts+=increment;previous=budget
            exposure=np.where(mask,budget,0).astype(np.int64)
            result=certify(counts,exposure,w,h,alpha)
            entry={'stream':name,'cumulative_exposure_per_cell':budget,
                   'total_exposure':int(exposure.sum()),'total_count':int(counts.sum()),
                   'result':result}
            box=poisson_log_box(counts,exposure,mask,float(alpha)/len(budgets))
            if None not in h:
                score=box_score(w,box,[float(x) for x in h])
                entry['garwood_box']={'worst_case_score':score if math.isfinite(score) else None,
                   'status':'FLOAT64_NEGATIVE_CANDIDATE' if score<0 else 'INCONCLUSIVE',
                   'calibration':'Fixed-look baseline alpha split over three looks; quantiles not outward certified'}
            else:
                score=box_score(w,box,[0]*len(w))
                entry['garwood_box']={'worst_case_score':score if math.isfinite(score) else None,
                   'status':'FLOAT64_NEGATIVE_CANDIDATE' if score<0 else 'INCONCLUSIVE',
                   'calibration':'No gain bound needed by this pure skew witness; alpha split over three looks'}
            if name.startswith('four_cycle'):
                pairs=[]
                for i,j in cycles:
                    q=np.zeros(4,dtype=int);q[i]=1;q[j]=-1
                    pair=certify(counts,exposure,np.outer(q,q).tolist(),[0]*4,alpha)
                    pairs.append({'edge':[i,j],'status':pair['status'],
                                  'certified_margin':pair['certified_margin']})
                entry['all_supported_pairwise_witnesses']=pairs
            if name=='four_cycle_incompatible_H0':
                entry['same_counts_relaxed_calibration']=certify(counts,exposure,w,[F(3,16)]*4,alpha)
            raw[name+'_'+str(budget)+'_counts']=counts.copy()
            raw[name+'_'+str(budget)+'_exposures']=exposure.copy()
            raw[name+'_log_rate']=ell.copy()
            raw[name+'_observed_mask']=mask.copy()
            records.append(entry)
    # Deterministic implementation negatives: missing directions and zero counts.
    zero=np.zeros((4,4),dtype=np.int64)
    exposures=np.where(mask4,100,0).astype(np.int64)
    zero_result=certify(zero,exposures,path_stress(4),[0]*4,alpha)
    assert zero_result['status']=='INCONCLUSIVE' and zero_result['scale']=='0'
    bad=next(r for r in records if r['stream']=='four_cycle_incompatible_H0' and r['cumulative_exposure_per_cell']==10000)
    assert bad['result']['status']=='REJECT_MODEL_FAMILY'
    assert all(p['status']=='INCONCLUSIVE' for p in bad['all_supported_pairwise_witnesses'])
    assert bad['same_counts_relaxed_calibration']['status']=='INCONCLUSIVE'
    assert all(r['result']['status']=='INCONCLUSIVE' for r in records if r['stream']=='four_cycle_valid_H0')
    summary={'plan_sha256':hashlib.sha256(plan_bytes).hexdigest(),'seed':plan['seed'],
             'evidence_class':'VERIFIED','data_type':'SYNTHETIC',
             'family_alpha':str(F(plan['family_alpha'])),'stream_alpha':str(alpha),
             'records':records,'all_zero_count_control':zero_result,
             'cpu_wall_seconds':time.perf_counter()-start,'gpu_used':False,
             'limits':['No general power estimate','No physical or human observations',
                       'Poisson/stationarity/calibration assumptions are premises',
                       'INCONCLUSIVE is not model feasibility or truth']}
    (HERE/'certified_count_results.json').write_text(json.dumps(summary,indent=2)+'\n')
    np.savez_compressed(HERE/'certified_count_raw.npz',**raw)
    print(json.dumps({'plan_sha256':summary['plan_sha256'],'cpu_wall_seconds':summary['cpu_wall_seconds'],
       'records':[{'stream':r['stream'],'T':r['cumulative_exposure_per_cell'],
          'status':r['result']['status'],'margin':r['result']['certified_margin'],
          'box_score':r['garwood_box']['worst_case_score']} for r in records]},indent=2))


if __name__=='__main__':
    main()
