#!/usr/bin/env python3
"""Exact 3-cycle primal/dual optimizer and zero-count nonattainment fixture.

No RNG, no sampled or empirical observations. R002 is imported read-only with
bytecode writing disabled. This script writes only its sibling JSON result.
"""
from __future__ import annotations
from fractions import Fraction as F
import hashlib
import importlib.util
import json
from pathlib import Path
import platform
import sys

sys.dont_write_bytecode=True
import mpmath as mp
import numpy as np
import sympy as sp

HERE=Path(__file__).resolve().parent
PROJECT=HERE.parents[1]
R002_MODULE=PROJECT/'R002/core/certified_poisson.py'


def load_reference_operator():
    spec=importlib.util.spec_from_file_location('xi_glitch_r002_readonly_loop_audit',R002_MODULE)
    module=importlib.util.module_from_spec(spec)
    sys.modules[spec.name]=module
    spec.loader.exec_module(module)
    return module


def exact_matrix_strings(matrix):
    return [[str(matrix[i,j]) for j in range(matrix.cols)] for i in range(matrix.rows)]


def interval_contains_high_precision(interval,value):
    lo=mp.mpf(interval.lo.numerator)/interval.lo.denominator
    hi=mp.mpf(interval.hi.numerator)/interval.hi.denominator
    return lo<=value<=hi


def main():
    operator=load_reference_operator()
    mp.mp.dps=90
    cycle=[(0,1),(1,2),(2,0)]
    permutation=sp.Matrix([[0,1,0],[0,0,1],[1,0,0]])
    j=sp.eye(3)-sp.ones(3)/3
    w=9*(sp.eye(3)-permutation)
    symmetric=(w+w.T)/2
    skew=(w-w.T)/2
    assert symmetric==sp.Rational(27,2)*j
    assert w*sp.ones(3,1)==sp.zeros(3,1)
    assert w.T*sp.ones(3,1)==sp.zeros(3,1)
    assert symmetric.eigenvals()=={sp.Integer(0):1,sp.Rational(27,2):2}

    # Independently prove the exact observed-log model is the half-space sum L<=0.
    l0,l1,l2=sp.symbols('L01 L12 L20',real=True)
    s=l0+l1+l2
    h=s/3
    q=sp.Matrix([0,2*(h-l0),2*(h-l0)+2*(h-l1)])
    q=q-sp.ones(3,1)*sum(q)/3
    alpha=sp.ones(3,1)*h/2+q/2
    beta=sp.ones(3,1)*h/2-q/2
    symbolic_logs=[sp.simplify(alpha[i]+beta[k]) for i,k in cycle]
    assert symbolic_logs==[l0,l1,l2]
    assert sum(q)==0
    assert all(sp.simplify(alpha[i]+beta[i]-h)==0 for i in range(3))

    counts=np.zeros((3,3),dtype=np.int64)
    exposure=np.zeros((3,3),dtype=np.int64)
    for i,k in cycle:
        counts[i,k]=10;exposure[i,k]=1
    weights=[[F(int(w[i,k])) for k in range(3)] for i in range(3)]
    bound,dual_check=operator.lower_bound_interval(counts,exposure,weights,[0,0,0])
    assert bound is not None
    threshold=operator.log_interval(F(20))
    assert bound.lo>threshold.hi
    c=sp.log(sp.factorial(10))-11*sp.log(2)
    primal=3*(1+c)
    dual_expression=sum((10+int(w[i,k]))*(1-sp.log(10+int(w[i,k])))+c for i,k in cycle)
    assert sp.simplify(primal-dual_expression)==0
    full_objective=sp.exp(l0)+sp.exp(l1)+sp.exp(l2)-10*s+3*c
    exact_gap=sum(sp.exp(t)-1-t for t in [l0,l1,l2])-9*s
    assert sp.simplify(full_objective-primal-exact_gap)==0
    gradient=sp.Matrix([sp.diff(full_objective,t).subs({l0:0,l1:0,l2:0}) for t in [l0,l1,l2]])
    assert gradient==sp.Matrix([-9,-9,-9])
    assert gradient+9*sp.ones(3,1)==sp.zeros(3,1)
    high_precision=3*(1+mp.log(mp.factorial(10))-11*mp.log(2))
    assert interval_contains_high_precision(bound,high_precision)

    # All-zero counts: W=9(I-P) is out of the conjugate domain N+W>=0.
    # W=0 attains the dual optimum, but every finite primal has larger value.
    zero_counts=np.zeros((3,3),dtype=np.int64)
    zero_weights=[[F(0) for _ in range(3)] for _ in range(3)]
    invalid_bound,_=operator.lower_bound_interval(zero_counts,exposure,weights,[0,0,0])
    assert invalid_bound is None
    zero_bound,zero_dual_check=operator.lower_bound_interval(zero_counts,exposure,zero_weights,[0,0,0])
    assert zero_bound is not None
    zero_infimum=-3*mp.log(2)
    assert interval_contains_high_precision(zero_bound,zero_infimum)
    sequence=[]
    for k in [1,2,3,4]:
        x=k*j  # centered rational coordinates in R^3, affine dimension two
        distance_squared=sp.Matrix(3,3,lambda a,b:sum((x[a,t]-x[b,t])**2 for t in range(3)))
        assert all(distance_squared[a,b]==2*k*k for a,b in cycle)
        assert x.T*sp.ones(3,1)==sp.zeros(3,1)
        logs=-distance_squared/2
        assert all(logs[a,b]==-k*k for a,b in cycle)
        gap=3*mp.exp(-k*k)
        assert gap>0
        sequence.append({'k':k,'centered_coordinates':exact_matrix_strings(x),
                         'self_logs':['0','0','0'],'observed_logs':[-k*k]*3,
                         'objective_exact':f'3*exp(-{k*k})-3*log(2)',
                         'objective_high_precision':mp.nstr(zero_infimum+gap,70),
                         'strict_gap_exact':f'3*exp(-{k*k})',
                         'strict_gap_high_precision':mp.nstr(gap,70)})

    report={
        'schema':'xi-glitch-r003-exact-loop-optimizer-1',
        'evidence':'THEOREM with independent symbolic and rational-enclosure executable verification',
        'observation_provenance':'Constructed integer fixture; no RNG, sampling, empirical or physical observations',
        'random_seed':None,
        'observed_edges':[list(e) for e in cycle],
        'exposures':exposure.tolist(),
        'gain_upper':['0','0','0'],
        'predictive_model':'fixed joint product Gamma(1,1) rate mixture, every observed cell retained',
        'observed_log_family':{
            'exact_set':'{(L01,L12,L20) in R^3 : L01+L12+L20 <= 0}',
            'necessity':'Sum observed logs = sum h_i - half sum cycle squared distances <= 0.',
            'sufficiency':'For s=sum L<=0 choose coincident points, h_i=s/3 and the recorded centered gain potential.',
            'symbolic_centered_q':[str(t) for t in q],
            'symbolic_alpha':[str(t) for t in alpha],
            'symbolic_beta':[str(t) for t in beta],
            'symbolic_reconstruction_verified':True,
        },
        'positive_count_case':{
            'counts':counts.tolist(),
            'unique_observed_log_optimizer':['0','0','0'],
            'optimizer_latent_realization':'All coordinates zero, all h_i=0, centered gain potential q=0.',
            'gradient_at_optimizer':['-9','-9','-9'],
            'scalar_halfspace_KKT_multiplier':'9',
            'witness':exact_matrix_strings(w),
            'symmetric_part':exact_matrix_strings(symmetric),
            'skew_part':exact_matrix_strings(skew),
            'symmetric_eigenvalues':{'0':1,'27/2':2},
            'conjugate_masses_N_plus_W':['1','1','1'],
            'R002_exact_dual_check':dual_check,
            'primal_optimum_exact':'3*(1+log(10!)-11*log(2))',
            'dual_optimum_exact':'3*(1+log(10!)-11*log(2))',
            'symbolic_primal_dual_gap':'0',
            'global_gap_identity':'F(L)-F*=sum_i(exp(L_i)-1-L_i)-9*sum_i L_i',
            'optimum_high_precision':mp.nstr(high_precision,80),
            'rational_Fenchel_enclosure':bound.as_dict(),
            'alpha':'1/20','threshold_log20':threshold.as_dict(),
            'exact_interval_comparison_rejects':True,
            'certified_margin_display':float(bound.lo-threshold.hi),
            'rational_fixed_witness_used_without_float_search':True,
        },
        'zero_count_case':{
            'counts':zero_counts.tolist(),
            'same_observed_strongly_connected_graph':True,
            'positive_count_support_has_no_edges':True,
            'infimum_exact':'-3*log(2)',
            'infimum_high_precision':mp.nstr(zero_infimum,80),
            'finite_primal_optimizer_exists':False,
            'strict_finite_primal_gap':'sum_i exp(L_i) > 0 for every finite observed log vector',
            'dual_optimizer':'W=0',
            'dual_is_attained':True,
            'zero_witness_exact_dual_check':zero_dual_check,
            'rational_infimum_enclosure':zero_bound.as_dict(),
            'positive_case_witness_rejected_by_conjugate_domain':True,
            'finite_gap_sequence':sequence,
            'general_sequence':'x_i(k)=k*(e_i-(1/3)1), h_i=0, q=0 gives L_cycle=-k^2 and gap=3 exp(-k^2) -> 0.',
        },
        'interpretation_limits':[
            'Observed strong connectivity and closed model image alone do not imply primal attainment.',
            'The example illustrates why a positive-count condition matters; it does not prove that condition is necessary in every other design.',
            'This independently checks one exact primal/dual case; it is not a proof of the general strong-connectivity theorem.',
            'The fixed-fixture rejection is not a power estimate or empirical discovery.',
            'No global novelty or proof-assistant verification claim.',
        ],
        'runtime':{'python':platform.python_version(),'numpy':np.__version__,'sympy':sp.__version__,
                   'mpmath':mp.__version__,'GPU_used':False},
        'reference_operator_path':'R002/core/certified_poisson.py',
        'reference_operator_sha256':hashlib.sha256(R002_MODULE.read_bytes()).hexdigest(),
        'reference_R002_manifest_sha256':hashlib.sha256((PROJECT/'R002/MANIFEST.json').read_bytes()).hexdigest(),
        'reference_archive_modified':False,
        'source_sha256':hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    }
    (HERE/'exact_loop_optimizer_results.json').write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps({'positive_count_case':report['positive_count_case'],
                      'zero_count_infimum':report['zero_count_case']['infimum_exact'],
                      'zero_count_primal_attained':False,'zero_count_dual_attained':True,
                      'reference_archive_modified':False},indent=2))


if __name__=='__main__':
    main()
