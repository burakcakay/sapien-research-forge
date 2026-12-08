"""R002 exact sparse/interval feasibility witnesses; no human or physical data.
Run with Python 3 and SymPy. Outputs are deterministic exact symbolic evidence.
"""
from pathlib import Path
from itertools import combinations
import json
import sympy as s

OUT=Path(__file__).resolve().parent

def psd_by_principal_minors(M):
    if M!=M.T:return False
    n=M.rows
    return all(M.extract(ix,ix).det()>=0 for k in range(1,n+1) for ix in combinations(range(n),k))

def valid_dual(W):
    n=W.rows;one=s.ones(n,1)
    return W*one==s.zeros(n,1) and W.T*one==s.zeros(n,1) and psd_by_principal_minors((W+W.T)/2)

def box_upper(W,H,intervals):
    """Extended-real support value; absent directed entries are unrestricted.
    Zero coefficients are skipped before multiplying infinite endpoints.
    """
    assert valid_dual(W)
    value=sum(W[i,i]*H[i] for i in range(W.rows))
    for i in range(W.rows):
        for j in range(W.cols):
            if i==j or W[i,j]==0:continue
            lo,hi=intervals.get((i,j),(-s.oo,s.oo))
            endpoint=hi if W[i,j]>0 else lo
            term=W[i,j]*endpoint
            if term==s.oo:return s.oo
            value+=term
    return s.simplify(value)

def graph_path_stress(weights):
    k=len(weights);n=k+1;Z=s.zeros(n)
    for i,w in enumerate(weights):
        b=s.zeros(n,1);b[i]=1;b[i+1]=-1
        Z+=w*b*b.T
    b=s.zeros(n,1);b[0]=1;b[-1]=-1
    resistance=sum(1/w for w in weights)
    return Z-b*b.T/resistance,resistance

def difference_constraint_feasibility(n, skew_intervals):
    """Exact Bellman-Ford alternative for a <= potential_i-potential_j <= b."""
    arcs=[]
    for (i,j),(a,b) in skew_intervals.items():
        if b!=s.oo:arcs.append((j,i,s.sympify(b)))
        if a!=-s.oo:arcs.append((i,j,-s.sympify(a)))
    distances=[s.Integer(0)]*n;previous=[None]*n
    last=None
    for _ in range(n):
        last=None
        for u,v,w in arcs:
            if distances[v]>distances[u]+w:
                distances[v]=distances[u]+w;previous[v]=(u,v,w);last=v
        if last is None:return {'feasible':True,'potential':distances}
    node=last
    for _ in range(n):node=previous[node][0]
    start=node;cycle=[]
    while True:
        edge=previous[node];cycle.append(edge);node=edge[0]
        if node==start:break
    cycle.reverse()
    weight=sum(edge[2] for edge in cycle)
    assert weight<0
    return {'feasible':False,'negative_cycle':cycle,'cycle_weight':weight}

def run():
    records={}
    Z,R=graph_path_stress([s.Integer(1)]*3)
    assert valid_dual(Z) and Z.rank()==2 and Z.eigenvals()=={0:2,s.Integer(2):1,s.Rational(10,3):1}
    intervals={}
    for i,j in [(0,1),(1,2),(2,3)]:intervals[i,j]=intervals[j,i]=(-s.Rational(1,2),-s.Rational(1,2))
    intervals[0,3]=intervals[3,0]=(-s.Integer(6),-s.Integer(6))
    assert box_upper(Z,[0]*4,intervals)==-1
    for i,j in [(0,1),(1,2),(2,3),(0,3)]:
        q=s.zeros(4,1);q[i]=1;q[j]=-1
        assert box_upper(q*q.T,[0]*4,intervals)>=0
    eta,delta=s.symbols('eta delta',nonnegative=True)
    noisy={e:(v[0]-eta,v[1]+eta) for e,v in intervals.items()}
    support=box_upper(Z,[delta]*4,noisy)
    assert s.expand(support-(-1+(20*eta+16*delta)/3))==0
    # An exact boundary feasible model: eta=1/20, delta=1/8.
    ee,dd=s.Rational(1,20),s.Rational(1,8)
    step2=1+2*dd+2*ee
    X=s.Matrix([0,1,2,3])*s.sqrt(step2)
    L=s.Matrix(4,4,lambda i,j:dd-(X[i]-X[j])**2/2)
    for edge,(lo,hi) in intervals.items():
        assert lo-ee<=s.simplify(L[edge[0],edge[1]])<=hi+ee
    assert box_upper(Z,[dd]*4,{e:(v[0]-ee,v[1]+ee) for e,v in intervals.items()})==0
    assert sum(Z[i,j]*L[i,j] for i in range(4) for j in range(4))==0
    records['rank2_cycle_frontier']={'Z':[[str(x) for x in row] for row in Z.tolist()],
      'rank':2,'eigenvalues':['0','0','2','10/3'],'exact_center_score':'-1',
      'feasible_iff':'20*eta+16*delta >= 3, eta>=0, delta>=0',
      'boundary_example':{'eta':str(ee),'delta':str(dd),'step_squared':str(step2)},
      'all_supported_rank1_edge_tests_nonnegative':True}
    # Unequal positive conductances give the exact weighted-path family.
    Zw,Rw=graph_path_stress([s.Rational(1,2),s.Rational(2,3),s.Rational(3,5),s.Integer(2)])
    assert valid_dual(Zw) and Zw.rank()==3 and Rw==s.Rational(17,3)
    records['weighted_path']={'conductances':['1/2','2/3','3/5','2'],'effective_resistance':str(Rw),'rank':Zw.rank(),'exact_psd':True}
    # A nonsymmetric dual uses one-way observed cycles; a symmetric PSD dual cannot.
    P=s.Matrix([[0,1,0],[0,0,1],[1,0,0]])
    W=s.eye(3)-P
    directed={(0,1):(1,1),(1,2):(1,1),(2,0):(1,1)}
    assert valid_dual(W) and box_upper(W,[0]*3,directed)==-3
    records['one_way_cycle_mixed_dual']={'W':[[str(v) for v in row] for row in W.tolist()],'exact_upper_score':'-3','symmetric_part_eigenvalues':['0','3/2','3/2']}
    # One-sided intervals: do not clip zero-count log lower endpoint.
    zero_count=dict(directed);zero_count[0,1]=(-s.oo,s.Integer(1))
    assert box_upper(W,[0]*3,zero_count)==s.oo
    # An unobserved zero-coefficient entry must not cause 0*infinity -> NaN.
    assert box_upper(s.zeros(3),[0]*3,{})==0
    records['infinite_interval_handling']={'negative_weight_on_zero_lower_returns_infinity':True,'zero_weight_unobserved_returns_zero':True}
    # Weak infeasibility: exact impossible projection is a limit of valid models.
    eps=s.symbols('eps',positive=True)
    xx=s.Matrix([0,eps,1/eps+eps/2]);potential=s.Matrix([0,0,-xx[2]**2])
    Lweak=s.Matrix(3,3,lambda i,j:(potential[i]-potential[j])/2-(xx[i]-xx[j])**2/2)
    assert s.simplify(Lweak[0,1]+eps**2/2)==0
    assert s.simplify(Lweak[1,0]+eps**2/2)==0
    assert s.simplify(Lweak[0,2])==0 and s.simplify(Lweak[1,2]-1)==0
    assert all(s.simplify(Lweak[i,i])==0 for i in range(3))
    assert s.limit(Lweak[2,0],eps,0,dir='+')==-s.oo
    assert s.limit(Lweak[2,1],eps,0,dir='+')==-s.oo
    records['weak_infeasibility']={'observed_limit':{'L01':'0','L10':'0','L02':'0','L12':'1'},'diagonal_upper':'0','finite_model_approximation_verified':True,'missing_reverse_logs_diverge_to':'-infinity'}
    # A fundamental cycle interval test can miss incompatible shared choices.
    constraints={(0,1):(0,1),(1,2):(0,0),(2,3):(0,0),(0,2):(0,0),(0,3):(1,1)}
    skew_result=difference_constraint_feasibility(4,constraints)
    assert not skew_result['feasible'] and skew_result['cycle_weight']==-1
    relaxed=dict(constraints);relaxed[0,3]=(0,1)
    assert difference_constraint_feasibility(4,relaxed)['feasible']
    records['fundamental_cycles_insufficient']={'tree':'01,12,23','s01_interval':['0','1'],'s12':'0','s23':'0','s02':'0','s03':'1',
      'basis_cycle_intervals':[['0','1'],['-1','0']],'combined_cycle_02_23_30_sum':'-1','bellman_ford_negative_cycle':[[str(v) for v in edge] for edge in skew_result['negative_cycle']]}
    # Fenchel conjugate: algebraically substitute its maximizing finite log-rate.
    N,T,y,c=s.symbols('N T y c',real=True)
    a=s.symbols('a',positive=True);tt=s.symbols('Tpositive',positive=True)
    optimum=s.log(a/tt)
    conjugate=s.simplify(a*optimum-tt*s.exp(optimum)-c)
    assert s.simplify(conjugate-(a*(s.log(a/tt)-1)-c))==0
    records['poisson_fenchel_algebra']={'a':'N+y','a_positive':'a*(log(a/T)-1)-c','a_zero':'-c','a_negative':'+infinity','lower_bound_sign':'-sum(f_star(W_e))-sum(Z_ii*H_i)'}
    out={'evidence':'EXACT_SYMBOLIC_SYNTHETIC','seed':None,'records':records}
    (OUT/'exact_interval_results.json').write_text(json.dumps(out,indent=2)+'\n')
    print(json.dumps(out,indent=2))

if __name__=='__main__':run()
