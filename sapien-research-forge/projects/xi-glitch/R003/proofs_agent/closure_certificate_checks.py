"""Exact R003 checks for strong-connectivity closure and interval duality.
All arithmetic is rational or symbolic; constructions are deterministic.
"""
from pathlib import Path
from fractions import Fraction as F
from collections import deque
import json
import sympy as s

OUT=Path(__file__).resolve().parent

def bfs_paths(n,edges,root):
    adj=[[] for _ in range(n)]
    for e in edges:adj[e[0]].append(e[1])
    paths={root:[]};queue=deque([root])
    while queue:
        u=queue.popleft()
        for v in adj[u]:
            if v not in paths:paths[v]=paths[u]+[(u,v)];queue.append(v)
    return paths

def lower_bound_geometry(n,edges,H,lower):
    """Exact lower-only feasibility and, on SC support, finite compactness bounds."""
    H=[F(x) for x in H];lower={e:F(lower[e]) for e in edges}
    if len(H)!=n:raise ValueError('one finite external upper log-product per vertex required')
    if n<2 or len(edges)!=len(set(edges)) or any(i==j or not(0<=i<n and 0<=j<n) for i,j in edges):
        raise ValueError('distinct directed offdiagonal edges and n>=2 required')
    c={e:H[e[0]]+H[e[1]]-2*lower[e] for e in edges}
    paths=bfs_paths(n,edges,0)
    sc=len(paths)==n and len(bfs_paths(n,[(j,i) for i,j in edges],0))==n
    q=[F(0)]*n;pred=[None]*n;last=None
    for _ in range(n):
        last=None
        for i,j in edges:
            if q[j]>q[i]+c[i,j]:q[j]=q[i]+c[i,j];pred[j]=(i,j);last=j
        if last is None:break
    if last is not None:
        node=last
        for _ in range(n):node=pred[node][0]
        start=node;cycle=[]
        while True:
            edge=pred[node];cycle.append(edge);node=edge[0]
            if node==start:break
        cycle.reverse();weight=sum(c[e] for e in cycle)
        assert weight<0
        W=[[F(0) for _ in range(n)] for _ in range(n)]
        for i,j in cycle:W[i][i]+=1;W[i][j]-=1
        score=sum(W[i][i]*H[i] for i in range(n))+sum(W[i][j]*lower[i,j] for i,j in edges)
        assert score==weight/2 and score<0
        return {'feasible':False,'strongly_connected':sc,'negative_cycle':cycle,'cycle_cost':weight,'dual':W,'dual_upper':score}
    # Normalize the returned primal to the same gauge used by all bounds.
    shift=q[0];q=[value-shift for value in q]
    # The zero-dimensional primal is always available for lower-only constraints.
    rank0_logs={(i,j):(H[i]+H[j]+q[i]-q[j])/2 for i,j in edges}
    assert all(rank0_logs[e]>=lower[e] for e in edges)
    result={'feasible':True,'strongly_connected':sc,'rank0_potential':q,'rank0_logs':rank0_logs}
    if not sc:return result
    dist=[[None]*n for _ in range(n)]
    for i in range(n):dist[i][i]=F(0)
    for e in edges:dist[e[0]][e[1]]=c[e]
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] is not None and dist[k][j] is not None:
                    candidate=dist[i][k]+dist[k][j]
                    if dist[i][j] is None or candidate<dist[i][j]:dist[i][j]=candidate
    assert all(dist[i][i]==0 for i in range(n))
    qlo=[-dist[i][0] for i in range(n)];qhi=[dist[0][i] for i in range(n)]
    Dupper={e:c[e]+dist[e[1]][e[0]] for e in edges}
    Lupper={e:(H[e[0]]+H[e[1]]+dist[e[1]][e[0]])/2 for e in edges}
    assert all(b>=0 for b in Dupper.values())
    radii={v:F(len(path))*sum(Dupper[e] for e in path) for v,path in paths.items()}
    result.update({'potential_lower':qlo,'potential_upper':qhi,'edge_squared_distance_upper':Dupper,
      'edge_log_upper':Lupper,'root_squared_radius_upper':radii,'centered_gram_trace_upper':sum(radii.values()),'shortest_path_costs':dist})
    return result

def positive_circulation_dual(n,edges):
    """Integer interior dual from one directed return cycle for every edge."""
    flow={e:0 for e in edges}
    for i,j in edges:
        paths=bfs_paths(n,edges,j)
        if i not in paths:raise ValueError('every edge needs a directed return path')
        for edge in [(i,j)]+paths[i]:flow[edge]+=1
    W=s.zeros(n)
    for (i,j),value in flow.items():W[i,j]-=value;W[i,i]+=value
    assert W*s.ones(n,1)==s.zeros(n,1) and W.T*s.ones(n,1)==s.zeros(n,1)
    return W,flow

def serial(x):
    if isinstance(x,F):return str(x)
    if isinstance(x,dict):return {str(k):serial(v) for k,v in x.items()}
    if isinstance(x,(tuple,list)):return [serial(v) for v in x]
    return x

def run():
    records={}
    edges=[(0,1),(1,2),(2,3),(3,0),(0,2)]
    H=[F(-1),F(0),F(1,2),F(-1,3)];q=[F(0),F(1,4),F(-2,3),F(1,5)]
    X=[[F(0),F(0)],[F(1),F(0)],[F(1),F(2)],[F(-1),F(1)]]
    D={(i,j):sum((X[i][k]-X[j][k])**2 for k in range(2)) for i,j in edges}
    L={(i,j):(H[i]+H[j]+q[i]-q[j]-D[i,j])/2 for i,j in edges}
    lower={e:L[e]-F(1,10) for e in edges}
    bound=lower_bound_geometry(4,edges,H,lower)
    assert bound['feasible'] and bound['strongly_connected']
    for i in range(4):assert bound['potential_lower'][i]<=q[i]<=bound['potential_upper'][i]
    for e in edges:assert D[e]<=bound['edge_squared_distance_upper'][e] and L[e]<=bound['edge_log_upper'][e]
    XX=s.Matrix(X);J=s.eye(4)-s.ones(4)/4;K=J*XX*XX.T*J
    assert s.trace(K)<=bound['centered_gram_trace_upper']
    records['strong_support_compactness_bounds']={'result':serial(bound),'actual_gram_trace':str(s.trace(K)),'all_exact_bounds_verified':True}
    cycle=[(0,1),(1,2),(2,0)]
    rejected=lower_bound_geometry(3,cycle,[0]*3,{(0,1):1,(1,2):0,(2,0):0})
    assert not rejected['feasible'] and rejected['dual_upper']==-1
    W=s.Matrix(rejected['dual']);assert W*s.ones(3,1)==s.zeros(3,1) and W.T*s.ones(3,1)==s.zeros(3,1)
    assert ((W+W.T)/2).is_positive_semidefinite
    records['negative_cycle_exact_lower_only_rejection']=serial(rejected)
    dag=[(0,1),(0,2),(1,2)]
    dag_result=lower_bound_geometry(3,dag,[0]*3,{(0,1):1,(0,2):-2,(1,2):3})
    assert dag_result['feasible'] and not dag_result['strongly_connected']
    records['nonstrong_lower_only_rank0_primal']=serial(dag_result)
    # A negative edge with no negative cycle originally gives BF q0=-2.
    gauge=lower_bound_geometry(2,[(1,0),(0,1)],[0,0],{(1,0):F(1),(0,1):F(-3,2)})
    assert gauge['feasible'] and gauge['strongly_connected'] and gauge['rank0_potential']==[0,2]
    assert all(gauge['potential_lower'][i]<=gauge['rank0_potential'][i]<=gauge['potential_upper'][i] for i in range(2))
    records['negative_edge_gauge_normalization']=serial(gauge)
    # Explicit extension of a separating edge functional to a full valid dual.
    support=[(0,1),(1,0),(1,2),(2,1),(2,3),(3,2),(3,0),(0,3)]
    Z=s.Matrix([[s.Rational(2,3),-1,0,s.Rational(1,3)],[-1,2,-1,0],[0,-1,2,-1],[s.Rational(1,3),0,-1,s.Rational(2,3)]])
    w={e:Z[e[0],e[1]] for e in support}
    out=[sum(w.get((i,j),0) for j in range(4) if i!=j) for i in range(4)]
    ins=[sum(w.get((j,i),0) for j in range(4) if i!=j) for i in range(4)]
    assert out==ins
    Wfull=s.Matrix(4,4,lambda i,j:-out[i] if i==j else w.get((i,j),0))
    assert Wfull==Z and Z.is_positive_semidefinite
    eta=s.Rational(1,10)
    center={e:(-s.Integer(6) if set(e)=={0,3} else -s.Rational(1,2)) for e in support}
    box_support=sum(w[e]*(center[e]+eta if w[e]>0 else center[e]-eta) for e in support)
    assert box_support==-s.Rational(1,3)
    records['separator_extension']={'edge_flow_balanced':True,'diagonal_recovered_as_negative_outsum':True,'centered_psd':True,'compact_box_upper':'-1/3'}
    Wzero,flow=positive_circulation_dual(4,support)
    assert all(v>0 for v in flow.values())
    Zzero=(Wzero+Wzero.T)/2
    assert Zzero.rank()==3 and Zzero.is_positive_semidefinite
    perturbed=Z+s.Rational(1,1000)*Wzero
    Zpert=(perturbed+perturbed.T)/2
    assert Zpert.rank()==3 and Zpert.is_positive_semidefinite
    strict_upper=sum(perturbed[i,j]*(center[i,j]+eta if perturbed[i,j]>0 else center[i,j]-eta) for i,j in support)
    assert strict_upper<0
    records['rational_interior_perturbation']={'integer_positive_flow':serial(flow),
        'integer_dual':[[str(v) for v in row] for row in Wzero.tolist()],
        'interior_rank':3,'rational_epsilon':'1/1000','perturbed_rank':3,'strict_box_upper':str(strict_upper)}
    # Non-SC support can fail closedness; same exact obstruction survives fixed H.
    eps=s.symbols('eps',positive=True);xx=s.Matrix([0,eps,1/eps+eps/2]);qq=s.Matrix([0,0,-xx[2]**2])
    weakL=s.Matrix(3,3,lambda i,j:(qq[i]-qq[j]-(xx[i]-xx[j])**2)/2)
    assert s.simplify(weakL[0,1]+eps**2/2)==0 and s.simplify(weakL[1,0]+eps**2/2)==0
    assert s.simplify(weakL[0,2])==0 and s.simplify(weakL[1,2])==1
    records['nonstrong_nonclosed_counterexample']={'support':[[0,1],[1,0],[0,2],[1,2]],'finite_limit':[0,0,0,1],'exact_sequence_verified':True}
    output={'evidence':'EXACT_SYMBOLIC_SYNTHETIC','seed':None,'records':records}
    (OUT/'closure_results.json').write_text(json.dumps(output,indent=2)+'\n')
    print(json.dumps(output,indent=2))

if __name__=='__main__':run()
