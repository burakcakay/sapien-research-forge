"""Sufficient-regime diagnostics and the exact lower-only channel operator.

Returned guarantees are conditional on the stated unrestricted-dimension,
separable-gain Gaussian family. This classifier does not test Poisson sampling
or calibration truth, and does not infer model feasibility from graph structure.
"""
from collections import deque
from fractions import Fraction
from numbers import Integral
from proofs_agent.closure_certificate_checks import lower_bound_geometry


def strongly_connected(n,edges):
    if n<2:
        raise ValueError('This operator uses n>=2 labelled nodes')
    def reachable(reverse):
        adj=[[] for _ in range(n)]
        for i,j in edges:
            if reverse:i,j=j,i
            adj[i].append(j)
        found={0};queue=deque([0])
        while queue:
            for j in adj[queue.popleft()]:
                if j not in found:found.add(j);queue.append(j)
        return len(found)==n
    return reachable(False) and reachable(True)


def certification_regime(counts,exposures,gain_upper):
    """Diagnose sufficient closure/attainment conditions, never scientific truth."""
    n=len(counts)
    if n<2 or len(exposures)!=n or len(gain_upper)!=n:
        raise ValueError('Matching matrices and node gain bounds are required')
    edges=[];positive=[]
    for i in range(n):
        if len(counts[i])!=n or len(exposures[i])!=n:
            raise ValueError('Square matrices required')
        for j in range(n):
            count=counts[i][j];t=Fraction(exposures[i][j])
            if isinstance(count,bool) or not isinstance(count,Integral) or count<0 or t<0:
                raise ValueError('Exact nonnegative Python integer counts and rational exposures required')
            if i==j and (count!=0 or t!=0):
                raise ValueError('Diagonals use external calibration, not this count likelihood')
            if t==0 and count!=0:
                raise ValueError('Positive count needs exposure')
            if i!=j and t>0:
                edges.append((i,j))
                if count>0:positive.append((i,j))
    for h in gain_upper:
        if h is not None:Fraction(h)  # Reject NaN/infinity; keep arbitrarily large rationals exact.
    finite=all(h is not None for h in gain_upper)
    sc=strongly_connected(n,edges);sc_positive=strongly_connected(n,positive)
    closed=finite and sc;attained=finite and sc_positive
    return {'observed_support_strongly_connected':sc,
      'positive_count_support_strongly_connected':sc_positive,'all_gain_bounds_finite':finite,
      'closed_observed_log_family_condition_verified':closed,
      'complete_separator_existence_for_compact_log_boxes_condition_verified':closed,
      'finite_attained_count_minimum_and_unique_observed_fit_condition_verified':attained,
      'inconclusive_if_condition_fails':True,'latent_geometry_uniqueness_claimed':False,
      'scope':'Sufficient structural conditions; unrestricted dimension, coincident labels allowed, offdiagonal counts, declared conditional likelihood and true external H'}


if __name__=='__main__':
    import json
    n=3;exposures=[[0]*n for _ in range(n)];positive=[[0]*n for _ in range(n)]
    for i,j in [(0,1),(1,2),(2,0)]:exposures[i][j]=1;positive[i][j]=10
    zero=[[0]*n for _ in range(n)]
    a=certification_regime(positive,exposures,[0]*n)
    b=certification_regime(zero,exposures,[0]*n)
    c=certification_regime(positive,exposures,[0,None,0])
    assert a['finite_attained_count_minimum_and_unique_observed_fit_condition_verified']
    assert b['closed_observed_log_family_condition_verified'] and not b['finite_attained_count_minimum_and_unique_observed_fit_condition_verified']
    assert not c['closed_observed_log_family_condition_verified']
    print(json.dumps({'positive_cycle':a,'zero_count_cycle':b,'one_unbounded_gain':c},indent=2))
