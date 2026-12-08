#!/usr/bin/env python3
"""Independent rational verification of the PSD-blind counterexample."""
from pathlib import Path
import json
import sympy as sp

half = sp.Rational(1, 2)
x = sp.Matrix([[0, 0], [1, 0], [0, 1]])
d = sp.Matrix(3, 3, lambda i, j: sum((x[i, k] - x[j, k])**2 for k in range(2)))
l0 = -d / 2
l = l0.copy()
l[0, 1] += half
l[1, 0] -= half
j = sp.eye(3) - sp.ones(3) / 3
k0 = j*x*x.T*j
k = j*(l+l.T)*j/2
a = l-l.T
d_recovered = sp.Matrix(3, 3, lambda i, jj: l[i,i]+l[jj,jj]-l[i,jj]-l[jj,i])
assert k == k0
assert d_recovered == d
assert k.eigenvals() == {sp.Integer(0):1,sp.Rational(1,3):1,sp.Integer(1):1}
cycle = a[0,1]+a[1,2]+a[2,0]
assert cycle == 1
result = {
    'evidence': 'VERIFIED: exact rational arithmetic',
    'logC': [[str(l[i,jj]) for jj in range(3)] for i in range(3)],
    'D2': [[str(d[i,jj]) for jj in range(3)] for i in range(3)],
    'K': [[str(k[i,jj]) for jj in range(3)] for i in range(3)],
    'eigenvalues': {str(e):int(m) for e,m in k.eigenvals().items()},
    'cycle_012': str(cycle),
    'conclusion':'Distance geometry passes; separable-gain Gaussian full model is impossible.',
    'sympy':sp.__version__,
}
p=Path(__file__).resolve().parent/'exact_audit.json'
p.write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
