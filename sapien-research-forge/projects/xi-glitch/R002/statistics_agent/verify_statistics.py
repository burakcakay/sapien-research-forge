"""Executed edge cases, likelihood identities, and adaptive acquisition trace."""
from dataclasses import asdict
from pathlib import Path
import json,math,platform,time
import numpy as np
import scipy
from scipy.special import gammaln
from poisson_certificates import (joint_log_mixture,mixture_constants,
    marginal_log_interval,holdout_witness,projected_unobserved_offset,
    witness_dual_upper,joint_gradient_hessian_diagonal)


def main():
    start=time.perf_counter()
    # Direct likelihood-mixture integral identity for integer shape.
    n=np.array([0,3,8]); t=np.array([0.,2.,5.]); ell=np.log([2.,1.5,.8])
    value=joint_log_mixture(ell,n,t)
    direct=sum(math.lgamma(int(ni)+1)-(ni+1)*math.log1p(ti)+ti*math.exp(li)-ni*li
               for ni,ti,li in zip(n,t,ell))
    assert abs(value-direct)<1e-12
    # Unobserved logs are genuinely unrestricted and do not contaminate evidence.
    modified=ell.copy();modified[0]=650
    assert joint_log_mixture(modified,n,t)==value
    zero=marginal_log_interval(0,1)
    assert zero[0]==-math.inf
    assert abs(math.exp(zero[1])-math.log(40))<1e-12
    positive=marginal_log_interval(12,4)
    assert positive[0]<math.log(3)<positive[1]
    for endpoint in positive:
        assert abs(joint_log_mixture([endpoint],[12],[4])-math.log(20))<1e-10
    assert marginal_log_interval(0,0)==(-math.inf,math.inf)
    gradient,hess=joint_gradient_hessian_diagonal(ell,n,t)
    assert np.all(hess>=0)
    finite_diff=[]
    for j in range(3):
        up=ell.copy();down=ell.copy();up[j]+=1e-5;down[j]-=1e-5
        finite_diff.append((joint_log_mixture(up,n,t)-joint_log_mixture(down,n,t))/2e-5)
    assert np.max(np.abs(gradient-finite_diff))<1e-8
    scenarios=[
        ([62,55],[20,20],[-1,-1],np.log([3,3]),0.0),
        ([10,10],[20,20],[-1,-1],np.log([3,3]),0.0),
        ([0,20],[10,10],[1,-1],np.log([.1,2]),0.0),
        ([0,3],[1,1],[-1,-1],np.log([.1,3]),0.0)]
    witnesses=[]
    for counts,exposures,weights,alternative,offset in scenarios:
        r=holdout_witness(counts,exposures,weights,alternative,offset)
        record=asdict(r)
        if r.multiplier is not None:
            dual=witness_dual_upper(counts,exposures,weights,r.multiplier,offset)
            record['numeric_dual_upper']=dual
            assert dual>=r.null_loglik_sup-1e-9
        witnesses.append(record)
    assert witnesses[0]['log_e']>math.log(20)
    assert witnesses[1]['log_e']<=0
    assert witnesses[2]['log_e']>math.log(20)
    assert witnesses[3]['status']=='SATURATED_NULL_LIMIT_ZERO_COUNT'
    assert witnesses[3]['log_e']<=0
    unbounded=projected_unobserved_offset([1,-1],[True,False],[-math.inf]*2,[math.inf]*2)
    calibrated=projected_unobserved_offset([1,1],[True,False],[-math.inf]*2,[math.inf,.2])
    assert unbounded==math.inf and calibrated==.2
    # A recorded adaptive trace; no simulation success fraction is used as proof.
    rng=np.random.default_rng(2026120802)
    true_rates=np.array([.3,.7,1.1,1.8,2.5,4.])
    counts=np.zeros(6,dtype=int);exposure=np.zeros(6)
    records=[]
    for step in range(240):
        posterior_variance=(counts+1)/(exposure+1)**2
        edge=step if step<6 else int(np.argmax(posterior_variance))
        tau=.5 if counts[edge]%2 else 1.
        y=int(rng.poisson(tau*true_rates[edge]))
        counts[edge]+=y;exposure[edge]+=tau
        records.append([step,edge,tau,y,joint_log_mixture(np.log(true_rates),counts,exposure)])
    np.savez_compressed(Path(__file__).with_name('adaptive_trace.npz'),
                        trace=np.asarray(records),true_rates=true_rates,
                        counts=counts,exposures=exposure)
    result={'status':'VERIFIED_NUMERICAL_IMPLEMENTATION_CHECKS',
            'general_validity':'Proof, not these checks, supplies coverage.',
            'real_data':False,'seed':2026120802,'zero_count_log_interval':list(zero),
            'positive_count_log_interval':list(positive),'holdout_examples':witnesses,
            'adaptive_trace':{'steps':240,'total_exposure':float(exposure.sum()),
                'final_counts':counts.tolist(),'final_exposures':exposure.tolist(),
                'largest_log_mixture_at_truth':float(max(row[4] for row in records)),
                'policy':'largest Gamma(1,1) posterior variance; exposure .5 for odd cumulative counts, 1 otherwise'},
            'versions':{'python':platform.python_version(),'numpy':np.__version__,'scipy':scipy.__version__},
            'runtime_seconds':time.perf_counter()-start}
    # Encode infinite endpoints explicitly as strings, avoiding nonstandard JSON.
    result['zero_count_log_interval']=['-Infinity',zero[1]]
    Path(__file__).with_name('statistics_verification.json').write_text(json.dumps(result,indent=2,allow_nan=False)+'\n')
    print(json.dumps({'status':result['status'],'zero_count_rate_upper':math.exp(zero[1]),
        'holdout_log_e':[x['log_e'] for x in witnesses],
        'trace_total_exposure':result['adaptive_trace']['total_exposure'],
        'runtime_seconds':result['runtime_seconds']},indent=2))


if __name__=='__main__':
    main()
