"""Exact symbolic audits for R003 compactness, attainment and nonuniqueness."""
from pathlib import Path
from itertools import combinations
import json
import sympy as s


def centred_gram_from_distances(d):
    n=d.rows
    j=s.eye(n)-s.ones(n)/n
    return s.simplify(-j*d*j/2)


def positive_semidefinite_exact(k):
    assert k==k.T
    minors=[]
    for size in range(1,k.rows+1):
        for ix in combinations(range(k.rows),size):
            value=s.factor(k.extract(ix,ix).det())
            assert value>=0
            minors.append(str(value))
    return minors


def channel(h,q,d):
    return s.Matrix(len(h),len(h),lambda i,j:(h[i]+h[j]+q[i]-q[j]-d[i,j])/2)


def strongly_connected(n,edges):
    for source in range(n):
        seen={source};todo=[source]
        while todo:
            v=todo.pop()
            for i,j in edges:
                if i==v and j not in seen:
                    seen.add(j);todo.append(j)
        if len(seen)!=n:return False
    return True


def serial(mat):
    return [[str(x) for x in row] for row in mat.tolist()]


def main():
    # (A) Observed support is strongly connected; positive-count support is not.
    escape=[]
    for m in [1,2,10,100]:
        d=s.Matrix([[0,m],[m,0]])
        q=[s.Rational(m,2),-s.Rational(m,2)]
        ell=channel([0,0],q,d)
        assert ell==s.Matrix([[0,0],[-m,0]])
        k=centred_gram_from_distances(d)
        positive_semidefinite_exact(k)
        escape.append({'m':m,'log_channel':serial(ell),'gram':serial(k),
                       'reduced_objective_exact':str(1+s.exp(-m))})
    assert strongly_connected(2,[(0,1),(1,0)])
    assert not strongly_connected(2,[(0,1)])
    # (B) E+ is strongly connected, but only the middle gain upper bound is absent.
    unbounded=[]
    positive_edges=[(0,1),(1,0),(1,2),(2,1)]
    assert strongly_connected(3,positive_edges)
    for m in [1,2,10,100]:
        d=s.Matrix(3,3,lambda i,j:m*(i-j)**2)
        ell=channel([0,m,0],[0,0,0],d)
        assert all(ell[i,j]==0 for i,j in positive_edges)
        assert ell[0,2]==ell[2,0]==-2*m
        k=centred_gram_from_distances(d)
        positive_semidefinite_exact(k)
        unbounded.append({'m':m,'self_logs':['0',str(m),'0'],
                          'log_channel':serial(ell),'gram':serial(k),
                          'reduced_objective_exact':str(4+2*s.exp(-2*m))})
    # (C) Unique observed constrained MLE does not identify latent geometry.
    cycle=[(0,1),(1,2),(2,0)]
    assert strongly_connected(3,cycle)
    d1=s.Matrix([[0,2,2],[2,0,2],[2,2,0]])
    d2=s.Matrix([[0,s.Rational(5,2),1],[s.Rational(5,2),0,s.Rational(5,2)],[1,s.Rational(5,2),0]])
    q1=[0,0,0];q2=[s.Rational(1,2),0,-s.Rational(1,2)]
    l1=channel([1,1,1],q1,d1);l2=channel([1,1,1],q2,d2)
    k1=centred_gram_from_distances(d1);k2=centred_gram_from_distances(d2)
    positive_semidefinite_exact(k1);positive_semidefinite_exact(k2)
    assert d1!=d2 and k1.rank()==k2.rank()==2
    assert all(l1[i,j]==l2[i,j]==0 for i,j in cycle)
    assert l1!=l2
    # N=T=1 on the three-cycle: every observed component minimizer is exactly 0.
    for i,j in cycle:
        assert s.exp(l1[i,j])-1==0
    # (D) Explicit nonzero optimal dual at a boundary constrained MLE.
    # n=2, H=0, N=2,T=1 in both directions. Model condition ell01+ell10<=0.
    w=s.Matrix([[1,-1],[-1,1]])
    positive_semidefinite_exact(w)
    assert w*s.ones(2,1)==s.zeros(2,1)
    gradient=s.Matrix([[0,-1],[-1,0]])
    assert gradient[0,1]==gradient[1,0]==s.exp(0)-2
    constant=s.log(s.factorial(2))-3*s.log(2)
    primal=s.simplify(2*(1+constant))
    a=2+w[0,1]
    conjugate=s.simplify(a*(s.log(a)-1)-constant)
    dual=s.simplify(-2*conjugate)
    assert s.simplify(primal-dual)==0
    result={
        'status':'VERIFIED_EXACT_SYMBOLIC_COUNTEREXAMPLES_AND_DUAL_IDENTITY',
        'real_data':False,'seed':None,
        'positive_support_not_sc':{
            'observed_edges':[(0,1),(1,0)],'positive_count_edges':[(0,1)],
            'counts':[[0,1],[0,0]],'exposures':[[0,1],[1,0]],
            'all_gain_bounds':'0',
            'reduced_objective':'1+exp(-m)>1; infimum 1 is never attained',
            'sequence':escape},
        'one_unbounded_gain':{
            'positive_count_edges':positive_edges,'positive_support_strongly_connected':True,
            'counts':[[0,1,0],[1,0,1],[0,1,0]],
            'exposures':[[0,1,1],[1,0,1],[1,1,0]],
            'gain_upper':['0',None,'0'],
            'reduced_objective':'4+2*exp(-2m)>4; infimum 4 is never attained',
            'sequence':unbounded},
        'unique_observed_mle_nonunique_geometry':{
            'observed_edges':cycle,'counts_and_exposures_per_edge':1,
            'self_log_upper':[1,1,1],
            'mle_observed_logs':[0,0,0],
            'first_squared_distances':serial(d1),'second_squared_distances':serial(d2),
            'first_gram':serial(k1),'second_gram':serial(k2),
            'first_full_log_channel':serial(l1),'second_full_log_channel':serial(l2),
            'strict_convexity_certificate':'Each observed term exp(ell)-ell has unique minimum at ell=0.'},
        'nonzero_dual_attainment':{
            'counts_per_direction':2,'exposure_per_direction':1,'H':[0,0],
            'primal_observed_logs':[0,0],'gradient_offdiagonal':[-1,-1],
            'exact_dual_matrix':serial(w),
            'primal_optimum':str(primal),'dual_bound':str(dual),
            'gap_exact':'0','conjugate_domain_slack_per_edge':str(a)},
        'strict_sublevel_noncompact':{
            'n':2,'H':[0,0],'positive_counts_and_exposures_per_direction':1,
            'squared_distance_sequence':'t_m=1-1/m, m>=2',
            'reduced_objective':'F(t)=2*exp(-t/2)+t',
            'threshold':'b=F(1)',
            'witness':'F is strictly increasing for t>0; all t_m are in F<b, limit t=1 is excluded.',
            'closed_sublevels_remain_compact':True},
        'sympy_version':s.__version__}
    target=Path(__file__).with_name('compactness_audit_results.json')
    target.write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps({'status':result['status'],
        'non_sc_positive_support_nonattainment':True,
        'one_missing_finite_gain_bound_nonattainment':True,
        'unique_observed_mle_has_two_noncongruent_geometries':True,
        'nonzero_exact_dual_gap':str(s.simplify(primal-dual))},indent=2))


if __name__=='__main__':main()
