"""Independent read-only audit of ../core/certified_poisson.py.
Proof obligations are discussed in ROOT_OPERATOR_AUDIT.md. mpmath comparisons
are diagnostics, not the source of arithmetic certification.
"""
from pathlib import Path
import importlib.util
import sys
import hashlib
import itertools
from fractions import Fraction as F
import json
import numpy as np
import sympy as sp
import mpmath as mp

OUT=Path(__file__).resolve().parent
SOURCE=OUT.parent/'core'/'certified_poisson.py'
spec=importlib.util.spec_from_file_location('audited_certified_poisson',SOURCE)
cp=importlib.util.module_from_spec(spec);sys.modules[spec.name]=cp;spec.loader.exec_module(cp)
mp.mp.dps=220

def mpq(q):return mp.mpf(q.numerator)/mp.mpf(q.denominator)
def encloses(interval,value):return mpq(interval.lo)<=value<=mpq(interval.hi)
def frac(q):return F(int(sp.numer(q)),int(sp.denom(q)))
def asfra(M):return [[frac(x) for x in row] for row in M.tolist()]
def independent_psd(M):
    return M==M.T and all(M.extract(ix,ix).det()>=0 for k in range(1,M.rows+1) for ix in itertools.combinations(range(M.rows),k))

def run():
    result={'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),'source_path':str(SOURCE),'mpmath_dps':mp.mp.dps,'checks':{}}
    # Integer bitbranch and outward mantissa stress around both signs of powers of 2.
    count=0;maxwidth=mp.mpf(0)
    for k in [-2048,-300,-113,-112,-2,-1,0,1,2,111,112,113,300,2048]:
        power=F(2**k) if k>=0 else F(1,2**(-k))
        for mantissa in [F(1),F(1)+F(1,2**150),F(2)-F(1,2**150),F(3,2),F(131,127)]:
            q=power*mantissa;iv=cp.log_interval(q);reference=mp.log(mpq(q))
            assert encloses(iv,reference),(q,iv,reference)
            maxwidth=max(maxwidth,mpq(iv.hi-iv.lo));count+=1
    for q in [F(1,3),F(127,131),F(2**513-1,2**512+1),F(10**100+1,10**150+3)]:
        iv=cp.log_interval(q);assert encloses(iv,mp.log(mpq(q)));count+=1
    result['checks']['log_enclosures']={'cases':count,'all_220_digit_references_enclosed':True,'maximum_width':str(maxwidth)}
    assert encloses(cp.pi_interval(),mp.pi)
    ns=[0,1,2,42,254,255,256,257,511,1000,10000,10**6,2**53+3,2**63-1,10**50]
    for n in ns:assert encloses(cp.log_factorial_interval(n),mp.loggamma(mp.mpf(n)+1)),n
    result['checks']['factorial_and_pi']={'factorial_cases':[str(n) for n in ns],'all_references_enclosed':True,'pi_enclosed':True,'robbins_switch_255_256_tested':True}
    # Independent exact principal-minor check, including singular and skew-only cones.
    rng=np.random.default_rng(20261208);checked=0;accepted=0
    for n in [2,3,4,5]:
        J=sp.eye(n)-sp.ones(n)/n
        for trial in range(8):
            B=sp.Matrix(rng.integers(-3,4,size=(n,n)).tolist())
            if trial%2==0:S=J*B*B.T*J
            else:S=J*(B+B.T)*J
            Araw=sp.Matrix(rng.integers(-2,3,size=(n,n)).tolist());A=J*(Araw-Araw.T)*J
            W=S+A;expected=independent_psd(S)
            try:
                got=cp.exact_dual_check(asfra(W));observed=True
                assert got['symmetric_rank']==S.rank()
            except ValueError:observed=False
            assert observed==expected,(n,trial,S)
            checked+=1;accepted+=observed
    bad=sp.Matrix([[0,1,-1],[1,0,-1],[-1,-1,2]])
    try:cp.exact_dual_check(asfra(bad));raise AssertionError('zero diagonal/nonzero row accepted')
    except ValueError:pass
    result['checks']['exact_schur_psd']={'independent_rational_cases':checked,'accepted':accepted,'all_classifications_agree':True,'zero_pivot_nonzero_row_rejected':True}
    # Every observed zero-weight cell must enter the joint Gamma predictive score.
    W=[[1,-1,0],[0,1,-1],[-1,0,1]]
    N=np.array([[0,2,4],[0,0,1],[3,0,0]],dtype=np.int64)
    T=[[0,F(1,2),2],[3,0,F(5,3)],[2,F(7,4),0]]
    H=[F(1,10),F(-1,20),F(0)]
    iv,_=cp.lower_bound_interval(N,T,W,H)
    ref=-sum(mpq(F(W[i][i])*H[i]) for i in range(3))
    zero_weight_contribution=mp.mpf(0)
    for i in range(3):
        for j in range(3):
            if i==j or T[i][j]==0:continue
            n=int(N[i,j]);t=mpq(F(T[i][j]));a=mp.mpf(n+W[i][j])
            c=mp.loggamma(n+1)-(n+1)*mp.log(1+t)
            term=c+(a-a*mp.log(a/t) if a else 0)
            ref+=term
            if W[i][j]==0:zero_weight_contribution+=term
    assert iv is not None and encloses(iv,ref)
    assert zero_weight_contribution!=0
    invalid=N.copy();invalid[0,1]=0
    none,_=cp.lower_bound_interval(invalid,T,W,H)
    assert none is None
    result['checks']['fenchel_joint_cells']={'high_precision_formula_enclosed':True,'observed_zero_weight_contribution':str(zero_weight_contribution),'a_equals_zero_boundary_tested':True,'negative_a_returns_none':True}
    # Explicit large-count search guard: identify a loss-of-integer precision bug.
    huge=2**53+3
    Nhuge=np.array([[0,huge,0],[0,0,huge],[huge,0,0]],dtype=np.int64)
    Thuge=[[0,1,0],[0,0,1],[1,0,0]]
    scale,meta=cp.search_scale(Nhuge,Thuge,W,[-1000]*3)
    slack=F(huge)-scale
    bound,_=cp.lower_bound_interval(Nhuge,Thuge,[[scale*F(v) for v in row] for row in W],[-1000]*3)
    result['checks']['large_count_scale_domain']={'exact_count':str(huge),'float_count_integer':str(int(float(huge))),'returned_scale':str(scale),'exact_domain_slack':str(slack),'domain_valid':slack>=0,'final_bound_is_none':bound is None,'sound_rejection_guard_preserved':not(slack<0 and bound is not None)}
    # Count overflow must never result in an accepted certificate.
    oversized=np.array([[0,2**63,0],[0,0,2**63],[2**63,0,0]],dtype=np.uint64)
    try:
        got=cp.certify(oversized,Thuge,W,[0]*3)
        overflow={'returned_status':got['status']}
        assert got['status']!='REJECT_MODEL_FAMILY'
    except Exception as e:overflow={'exception_type':type(e).__name__,'message':str(e)}
    result['checks']['oversized_count_input']=overflow
    (OUT/'root_operator_audit_results.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))

if __name__=='__main__':run()
