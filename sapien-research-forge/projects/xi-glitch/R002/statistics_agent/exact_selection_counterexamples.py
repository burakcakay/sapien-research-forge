"""Exact finite counterexamples and adaptive mixture normalization certificate."""
from fractions import Fraction as F
from itertools import product
from math import factorial
from pathlib import Path
import json
import time


def exp_bounds_positive(x, terms=100):
    x=F(x)
    assert 0 <= x < terms+2
    term=F(1); total=term
    for k in range(1,terms+1):
        term*=x/k
        total+=term
    first=term*x/(terms+1)
    tail=first/(1-x/F(terms+2))
    return total,total+tail


def interval_record(lo,hi):
    return {'lower_exact':str(lo),'upper_exact':str(hi),
            'lower_float':float(lo),'upper_float':float(hi)}


def exact_fixed_ci_reuse(horizon=10,alpha=F(1,20)):
    # P(path counts)=exp(-t)*product 1/y!, so coefficient recursion is rational.
    state={0:F(1)}
    sets=[]
    for t in range(1,horizon+1):
        exp_lo,exp_hi=exp_bounds_positive(t)
        accept=[]
        partial=F(0)
        for count in range(100):
            previous=partial
            partial+=F(t)**count/factorial(count)
            cdf_lo,cdf_hi=partial/exp_hi,partial/exp_lo
            sf_lo,sf_hi=1-previous/exp_lo,1-previous/exp_hi
            if cdf_lo>=alpha/2 and sf_lo>=alpha/2:
                accept.append(count)
            elif cdf_hi<alpha/2 or sf_hi<alpha/2:
                pass
            else:
                raise ArithmeticError('Tail comparison needs tighter exact enclosure.')
            if sf_hi<alpha/2:
                break
        nxt={}
        for count in accept:
            nxt[count]=sum(value/F(factorial(count-prev))
                           for prev,value in state.items() if prev<=count)
        state=nxt
        sets.append({'exposure':t,'accepted_total_counts':accept})
    coeff=sum(state.values())
    lo,hi=exp_bounds_positive(horizon)
    cross_lo,cross_hi=1-coeff/lo,1-coeff/hi
    assert cross_lo>alpha
    return {'horizon':horizon,'alpha':str(alpha),
            'survival_coefficient_exact':str(coeff),
            'crossing_probability':interval_record(cross_lo,cross_hi),
            'acceptance_sets':sets,
            'identity':'P(cross by T)=1-exp(-T)*survival_coefficient'}


def exact_selected_edge_counterexample(edge_count=100):
    # For mean 1 the fixed equal-tail 95% Garwood CI fails exactly at count >=4.
    lo,hi=exp_bounds_positive(1)
    cdf3_lo,cdf3_hi=F(8,3)/hi,F(8,3)/lo
    elo,ehi=exp_bounds_positive(edge_count,terms=4*edge_count)
    power=F(8,3)**edge_count
    return {'edge_count':edge_count,
            'single_error_exact':'1-(8/3)*exp(-1)',
            'selected_error_exact':'1-((8/3)*exp(-1))^100',
            'single_error':interval_record(1-cdf3_hi,1-cdf3_lo),
            'selected_error':interval_record(1-power/elo,1-power/ehi)}


def exact_adaptive_mixture_normalization(rounds=3,cutoff=32):
    # Two fixed Gamma(1,1) mixing measures. The joint predictive density is
    # integrated exactly for count paths <= cutoff. Both edge and exposure adapt.
    total=F(0)
    path_count=0
    for path in product(range(cutoff+1),repeat=rounds):
        counts=[0,0]; exposure=[0,0]; coefficient=F(1)
        for r,y in enumerate(path):
            means=[F(counts[e]+1,exposure[e]+1) for e in range(2)]
            edge=(r%2) if means[0]==means[1] else int(means[1]>means[0])
            tau=1 if r==0 else 1+(path[r-1]%2)
            coefficient*=F(tau**y,factorial(y))
            counts[edge]+=y
            exposure[edge]+=tau
        predictive=coefficient
        for n,t in zip(counts,exposure):
            predictive*=F(factorial(n),(1+t)**(n+1))
        total+=predictive
        path_count+=1
    # Couple every potential increment to exposure 2. Its Gamma(1,1)-mixed
    # count has tail (2/3)^(cutoff+1); union over edges*rounds bounds omitted Q mass.
    missing_bound=F(2*rounds)*F(2,3)**(cutoff+1)
    assert total<=1<=total+missing_bound
    return {'rounds':rounds,'cutoff':cutoff,'enumerated_paths':path_count,
            'truncated_expected_joint_e_exact':str(total),
            'truncated_expected_joint_e_float':float(total),
            'omitted_e_expectation_upper_bound_exact':str(missing_bound),
            'omitted_e_expectation_upper_bound_float':float(missing_bound),
            'normalizer_interval_contains_one':True,
            'edge_policy':'select larger Gamma(1,1) posterior mean; alternate ties',
            'exposure_policy':'1 on round 0; then 1 + parity(previous count)',
            'proof_of_tail_bound':'At most 2*rounds potential exposure-2 increments; each has Gamma-Poisson tail (2/3)^(cutoff+1).'}


if __name__=='__main__':
    start=time.perf_counter()
    result={'status':'EXACT_RATIONAL_CERTIFICATES','real_data':False,'seed':None,
            'optional_stopping_counterexample':exact_fixed_ci_reuse(),
            'selection_counterexample':exact_selected_edge_counterexample(),
            'adaptive_joint_mixture':exact_adaptive_mixture_normalization()}
    result['runtime_seconds']=time.perf_counter()-start
    target=Path(__file__).with_name('exact_selection_results.json')
    target.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'runtime_seconds':result['runtime_seconds'],
        'optional_stopping_crossing':result['optional_stopping_counterexample']['crossing_probability']['lower_float'],
        'selected_edge_error':result['selection_counterexample']['selected_error']['lower_float'],
        'adaptive_path_count':result['adaptive_joint_mixture']['enumerated_paths'],
        'joint_truncated_e_mean':result['adaptive_joint_mixture']['truncated_expected_joint_e_float'],
        'omitted_mean_bound':result['adaptive_joint_mixture']['omitted_e_expectation_upper_bound_float']},indent=2))
