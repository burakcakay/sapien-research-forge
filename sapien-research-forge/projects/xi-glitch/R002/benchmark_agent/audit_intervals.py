#!/usr/bin/env python3
"""Independent distribution-tail audit of the implemented count intervals."""
from pathlib import Path
import json
import numpy as np
from scipy.stats import poisson
from poisson_intervals import garwood_rate_interval, poisson_log_box, linear_box_range

HERE=Path(__file__).resolve().parent
records=[]
for error in [.05,.001,1e-7]:
    for count in [0,1,2,10,100,10000]:
        for exposure in [.1,1.,10.]:
            low,high=garwood_rate_interval(np.array([count]),np.array([exposure]),error)
            low=float(low[0]);high=float(high[0])
            lower_tail=None if count==0 else float(poisson.sf(count-1,exposure*low))
            upper_tail=float(poisson.cdf(count,exposure*high))
            if lower_tail is not None:
                assert abs(lower_tail-error/2)<1e-11*error+1e-15
            assert abs(upper_tail-error/2)<1e-11*error+1e-15
            if count==0:
                assert low==0
                assert abs(high+np.log(error/2)/exposure)<1e-11
            records.append({'count':count,'exposure':exposure,'error':error,
                            'lower_rate':low,'upper_rate':high,
                            'P_at_lower_N_ge_count':lower_tail,
                            'P_at_upper_N_le_count':upper_tail})

# Direct summation of the discrete coverage law, not Monte Carlo.
coverage=[]
for error in [.05,.001]:
    for mean in [.001,.1,1.,5.,30.,100.,1000.]:
        max_count=int(poisson.isf(1e-14,mean))
        counts=np.arange(max_count+1)
        lo,hi=garwood_rate_interval(counts,np.ones(len(counts)),error)
        fails=(mean<lo)|(mean>hi)
        partial_failure=float(poisson.pmf(counts[fails],mean).sum())
        omitted_tail=float(poisson.sf(max_count,mean))
        failure_upper=partial_failure+omitted_tail
        assert failure_upper<=error+1e-12
        coverage.append({'mean':mean,'error':error,'failure_mass_summed':partial_failure,
                         'omitted_tail_upper':omitted_tail,'miscoverage_upper':failure_upper})

# Zero and missing cells preserve different information.
counts=np.array([[0,3],[-1,5]])
exposures=np.array([[1.,2.],[0.,3.]])
mask=counts>=0
box=poisson_log_box(counts,exposures,mask,.05)
assert np.isneginf(box.lower_log[0,0]) and np.isfinite(box.upper_log[0,0])
assert np.isneginf(box.lower_log[1,0]) and np.isposinf(box.upper_log[1,0])
assert box.lower_rate[0,0]==0
assert box.observed_cells==3
coefficient=np.array([[0,1],[0,-1]],dtype=int)
lo,hi=linear_box_range(coefficient,box.lower_log,box.upper_log)
assert np.isfinite([lo,hi]).all()

report={'evidence':'VERIFIED: numerical tail inversion and exact-law summation; not a proof by simulated coverage frequency',
        'tail_identity_checks':records,'direct_coverage_sums':coverage,
        'zero_count_lower_zero_preserved':True,'missing_cell_full_log_line_preserved':True,
        'zero_times_infinity_avoided':True,
        'limitation':'Chi-square quantiles and Poisson tails use float64 numerical special functions; formal outward-rounded endpoint proof is not claimed.'}
(HERE/'interval_audit.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({'tail_inversions':len(records),'coverage_sums':len(coverage),
                  'max_observed_tail_identity_absolute_error':max(abs(r['P_at_upper_N_le_count']-r['error']/2) for r in records),
                  'coverage':coverage},indent=2))
