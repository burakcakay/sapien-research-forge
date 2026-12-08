"""Executable algebraic witnesses for XI-GLITCH round R001.
Run: python exact_proofs.py
All `exact` checks use SymPy rational/algebraic arithmetic. Floating experiments
are labeled separately and are not substitutes for the general proofs.
"""
from pathlib import Path
import json
import sys
import platform
import numpy as np
import sympy as sp

OUT = Path(__file__).resolve().parent

def edm(X):
    n = X.rows
    return sp.Matrix(n, n, lambda i,j: sp.expand(sum((X[i,k]-X[j,k])**2 for k in range(X.cols))))

def log_channel(X, a, b):
    D = edm(X)
    return sp.Matrix(X.rows,X.rows,lambda i,j: a[i]+b[j]-D[i,j]/2)

def four(L, a, a0, b, b0):
    return L[a,b]-L[a,b0]-L[a0,b]+L[a0,b0]

def reconstruct_three_simplexes(L, blocks):
    """Returns centered EDM without any diagonal read, assuming dim <= d."""
    aa,bb,cc=blocks
    d=len(aa)-1
    def cross(U,V):
        return sp.Matrix(d,d,lambda i,j: four(L,U[i+1],U[0],V[j+1],V[0]))
    HAB,HCB,HCA=cross(aa,bb),cross(cc,bb),cross(cc,aa)
    GA=sp.simplify(HAB*HCB.inv()*HCA)
    # Coordinates need not contain radicals: use the A-dual coordinates
    # q(x) = A x and inverse metric GA^{-1}.
    GI=GA.inv()
    HB_A=HAB.T
    # r_v=A(x_v-x_b0), for every v outside A.
    r={v:sp.Matrix([four(L,aa[p+1],aa[0],v,bb[0]) for p in range(d)])
       for v in range(L.rows) if v not in aa}
    # z=B(x_a0-x_c0)=-B x_c0; B A^T * GA^{-1} maps A x to B x.
    z=sp.Matrix([four(L,bb[p+1],bb[0],aa[0],cc[0]) for p in range(d)])
    q_c0= -GA*HB_A.inv()*z
    q_b0=q_c0-r[cc[0]]
    q={aa[0]:sp.zeros(d,1)}
    for p,v in enumerate(aa[1:]): q[v]=GA[:,p]
    for v in range(L.rows):
        if v not in aa:q[v]=q_b0+r[v]
    D=sp.Matrix(L.rows,L.rows,lambda i,j: sp.simplify(((q[i]-q[j]).T*GI*(q[i]-q[j]))[0]))
    return D,GA

def anchor_reconstruct(L, anchors):
    d=len(anchors)-1
    # Uses only observed anchor diagonals and reciprocal anchor spokes.
    h={j:L[j,j] for j in anchors}
    Da=sp.Matrix(d+1,d+1,lambda i,j: -L[anchors[i],anchors[j]]-L[anchors[j],anchors[i]]+h[anchors[i]]+h[anchors[j]])
    GA=sp.Matrix(d,d,lambda i,j:(Da[i+1,0]+Da[j+1,0]-Da[i+1,j+1])/2)
    GI=GA.inv()
    q={anchors[0]:sp.zeros(d,1)}
    for p,j in enumerate(anchors[1:]):q[j]=GA[:,p]
    for i in range(L.rows):
        if i in anchors:continue
        offsets=[-L[i,j]-L[j,i]+h[j] for j in anchors]
        q[i]=sp.Matrix([(GA[p,p]-offsets[p+1]+offsets[0])/2 for p in range(d)])
        h[i]=sp.simplify((q[i].T*GI*q[i])[0]-offsets[0])
    D=sp.Matrix(L.rows,L.rows,lambda i,j:sp.simplify(((q[i]-q[j]).T*GI*(q[i]-q[j]))[0]))
    return D,h

def run():
    checks={}
    X=sp.Matrix([0,1,2,3]);Y=sp.Matrix([0,2,(3+sp.sqrt(73))/4,(5+sp.sqrt(73))/4])
    DD=sp.simplify(edm(Y)-edm(X))
    u0=sp.simplify((DD[0,1]+DD[0,2]-DD[1,2])/2)
    u=sp.Matrix([u0]+[sp.simplify(DD[0,i]-u0) for i in range(1,4)])
    a=sp.Matrix([0,0,0,0]);b=a.copy()
    LX=log_channel(X,a,b);LY=log_channel(Y,a+u/2,b+u/2)
    assert all(sp.simplify(LX[i,j]-LY[i,j])==0 for i in range(4) for j in range(4) if i!=j)
    assert edm(X)[0,1]==1 and edm(Y)[0,1]==4
    checks['fixed_dimension_1_continuum_witness']={'exact':True,'x':[str(v) for v in X],'y':[str(v) for v in Y],'gain_log_diagonal_shift':[str(v) for v in u],'distance12_squared':[1,4]}
    # Three disjoint affine simplexes in d=2; additional held-out vertex.
    X=sp.Matrix([[0,0],[1,0],[0,1],[3,2],[5,2],[3,5],[-2,4],[-1,6],[-3,5],[7,-3]])
    a=sp.Matrix([sp.Rational(i-3,7) for i in range(X.rows)])
    b=sp.Matrix([sp.Rational(2-i,11) for i in range(X.rows)])
    L=log_channel(X,a,b)
    # Symbols certify no diagonal access in three-simplex algorithm.
    Lmissing=L.copy()
    for i in range(X.rows):Lmissing[i,i]=sp.Symbol(f'unknown_diag_{i}')
    aa,bb,cc=[0,1,2],[3,4,5],[6,7,8]
    support={(i,j) for i in aa for j in range(X.rows) if j not in aa}
    support.update((i,j) for i in cc for j in bb+aa)
    support.update((i,j) for i in bb for j in [aa[0],cc[0]])
    for i in range(X.rows):
        for j in range(X.rows):
            if (i,j) not in support:Lmissing[i,j]=sp.Symbol(f'unobserved_{i}_{j}')
    Dhat,GA=reconstruct_three_simplexes(Lmissing,(aa,bb,cc))
    assert Dhat==edm(X)
    assert all(not v.free_symbols for v in Dhat)
    checks['three_simplexes_dim2_exact']={'exact':True,'n':X.rows,'d':2,'max_error':'0','observed_directed_entries':len(support),'all_other_entries_symbolic':True,'gram_A':[[str(v) for v in row] for row in GA.tolist()]}
    # Only first 3 diagonals are observed; mask all unneeded measurements.
    Lsparse=sp.zeros(X.rows)
    anchors=[0,1,2]
    for i in range(X.rows):
        for j in range(X.rows):
            Lsparse[i,j]=L[i,j] if (i in anchors or j in anchors) else sp.Symbol(f'unobserved_{i}_{j}')
    Dhat,hh=anchor_reconstruct(Lsparse,anchors)
    assert Dhat==edm(X)
    assert all(sp.simplify(hh[i]-L[i,i])==0 for i in range(X.rows))
    checks['anchor_dim2_exact']={'exact':True,'n':X.rows,'known_diagonals':3,'max_error':'0','unobserved_edges_ignored':True}
    # Without an ambient-dimension bound, anchors recover the projection only.
    R=sp.Matrix([[0,0],[0,0],[0,0],[1,2],[-2,1],[3,0],[0,-1],[2,2],[-1,3],[4,-2]])
    Xhigh=X.row_join(R)
    Lhigh=log_channel(Xhigh,a,b)
    Dprojection,hmin=anchor_reconstruct(Lhigh,anchors)
    assert Dprojection==edm(X)
    assert all(sp.simplify(hmin[i]+(R[i,:]*R[i,:].T)[0]-Lhigh[i,i])==0 for i in range(X.rows))
    for i in range(X.rows):
        for j in range(X.rows):
            if i==j:continue
            residue=(Lhigh[i,j]+Lhigh[j,i]-hmin[i]-hmin[j]+Dprojection[i,j])/2
            assert sp.simplify(residue-(R[i,:]*R[j,:].T)[0])==0
    checks['anchors_ambient_dim4_projection_dim2']={'exact':True,'n':X.rows,'observed_anchor_span':2,'actual_dimension':4,'projection_edm_error':'0','residual_gram_error':'0'}
    # Universal saturation tested for a reproducible family of arbitrary S.
    rng=np.random.default_rng(20261207)
    samples=[]
    for n in [2,3,4,8,16,32]:
        S=rng.normal(size=(n,n));S=(S+S.T)/2;np.fill_diagonal(S,0)
        J=np.eye(n)-np.ones((n,n))/n
        # Q[:,1:] is an orthonormal basis for 1-perp; full eigenvalues must NOT
        # be used when K0's restricted spectrum is entirely positive.
        Q,_=np.linalg.qr(np.column_stack([np.ones(n),np.eye(n)[:,:n-1]]))
        U=Q[:,1:]
        K0=J@S@J
        t=-np.linalg.eigvalsh(U.T@K0@U)[0]
        K=K0+t*J
        D=2*(t*np.ones((n,n))-S);np.fill_diagonal(D,0)
        vals,V=np.linalg.eigh(K)
        XX=V[:,vals>1e-9]*np.sqrt(vals[vals>1e-9])
        Dhat=((XX[:,None,:]-XX[None,:,:])**2).sum(axis=2)
        err=np.max(np.abs(Dhat-D))
        rank=int(np.count_nonzero(vals>1e-9))
        assert rank<=n-2 and err<1e-9
        delta=rng.normal(size=n)
        a=(t+delta)/2;b=(t-delta)/2
        L=S+(delta[:,None]-delta[None,:])/2
        Lfit=a[:,None]+b[None,:]-Dhat/2
        off=~np.eye(n,dtype=bool)
        errL=float(np.max(np.abs((L-Lfit)[off])))
        assert errL<1e-9
        samples.append({'n':n,'rank':rank,'t':float(t),'edm_max_error':float(err),'offdiag_log_channel_max_error':errL})
    checks['universal_saturation_numeric']={'verified':True,'seed':20261207,'samples':samples}
    # Exact unknown-diagonal inflation (all nonnegative integer u vectors).
    X=sp.Matrix([[0,0],[1,0],[0,1]])
    U=sp.diag(0,2,0)
    K=X*X.T
    J=sp.eye(3)-sp.ones(3)/3
    Kc=J*K*J
    Knew=Kc+J*U*J
    Dc=sp.Matrix(3,3,lambda i,j:Kc[i,i]+Kc[j,j]-2*Kc[i,j])
    Dnew=sp.Matrix(3,3,lambda i,j:Knew[i,i]+Knew[j,j]-2*Knew[i,j])
    assert all(Dnew[i,j]-Dc[i,j]==U[i,i]+U[j,j] for i in range(3) for j in range(3) if i!=j)
    checks['single_unobserved_diagonal_exact']={'exact':True,'u':['0','2','0'],'max_error':'0'}
    # Finite upper log-diagonal bounds: maximal-diagonal PSD is decisive.
    Xb=sp.Matrix([[0,0],[1,0],[0,1],[2,-1]])
    ab=sp.Matrix([0,sp.Rational(1,2),-1,sp.Rational(3,4)])
    bb=sp.Matrix([sp.Rational(1,3),0,sp.Rational(2,5),-1])
    Lb=log_channel(Xb,ab,bb)
    increments=sp.diag(0,0,sp.Rational(2,3),sp.Rational(5,4))
    Jb=sp.eye(4)-sp.ones(4)/4
    Lbmax=Lb+increments
    assert Jb*Lbmax*Jb==Jb*Xb*Xb.T*Jb+Jb*increments*Jb
    assert Jb*Lbmax*Jb==(Jb*Lbmax*Jb).T
    # Both terms on the RHS are exact Gram matrices, hence PSD.
    checks['finite_gain_upper_bound_monotonicity_exact']={'exact':True,'n':4,'known_diagonals':2,'psd_decomposition_verified':True}
    Rbad=sp.Matrix(3,3,lambda i,j:sp.Integer(1) if i==j else -sp.Rational(3,4))
    assert all(Rbad[i,j]**2<=Rbad[i,i]*Rbad[j,j] for i in range(3) for j in range(3))
    assert Rbad.eigenvals()=={-sp.Rational(1,2):1,sp.Rational(7,4):2}
    assert Rbad.det()==-sp.Rational(49,32)
    Lbad=sp.Matrix([[0,-sp.Rational(1,2),0,0,0],
        [-sp.Rational(1,2),0,-sp.Rational(1,2),-sp.Rational(1,2),-sp.Rational(1,2)],
        [0,-sp.Rational(1,2),1,-sp.Rational(3,4),-sp.Rational(3,4)],
        [0,-sp.Rational(1,2),-sp.Rational(3,4),1,-sp.Rational(3,4)],
        [0,-sp.Rational(1,2),-sp.Rational(3,4),-sp.Rational(3,4),1]])
    Jbad=sp.eye(5)-sp.ones(5)/5
    Kbad=Jbad*Lbad*Jbad
    witness=sp.Matrix([-3,0,1,1,1])
    assert (witness.T*Kbad*witness)[0]==-sp.Rational(3,2)
    Dp,hminbad=anchor_reconstruct(Lbad,[0,1])
    assert all(hminbad[i]==0 for i in range(5))
    assert sp.Matrix(3,3,lambda i,j:1 if i==j else (Lbad[i+2,j+2]+Lbad[j+2,i+2]-hminbad[i+2]-hminbad[j+2]+Dp[i+2,j+2])/2)==Rbad
    checks['pairwise_gain_bounds_pass_global_psd_fails_exact']={
        'exact':True,'pairwise_cauchy_schwarz_all_pass':True,
        'residual_eigenvalues':['-1/2','7/4','7/4'],'residual_determinant':'-49/32',
        'channel_n':5,'known_anchor_diagonals':2,'unobserved_diagonal_upper_bounds':['1','1','1'],
        'negative_witness':[str(v) for v in witness],'negative_quadratic_form':'-3/2',
        'log_channel_max_diagonal':[[str(v) for v in row] for row in Lbad.tolist()]}
    result={'python':platform.python_version(),'numpy':np.__version__,'sympy':sp.__version__,'checks':checks}
    (OUT/'proof_verification.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result,indent=2))

if __name__=='__main__':run()
