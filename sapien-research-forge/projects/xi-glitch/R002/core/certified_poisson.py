"""Count-to-cone certificates with a fixed joint Gamma(1,1) predictive model.

Search uses float64; acceptance uses rational arithmetic and enclosed logarithms.
This is executable arithmetic verification, not proof-assistant verification.
Rates and exposures are expressed in fixed reciprocal units before the prior is
chosen. All observed cells enter the SAME joint likelihood, including zero-weight
cells. Diagonal log gain bounds are external premises, not fitted from these data.
"""
from __future__ import annotations

from dataclasses import dataclass
from fractions import Fraction as F
from functools import lru_cache
import math
import numpy as np
from scipy.optimize import minimize_scalar
from scipy.special import gammaln

BITS = 112
TERMS = 44
DEN = 1 << BITS


def rational(x):
    if isinstance(x, F):
        return x
    if isinstance(x, (int, np.integer)):
        return F(int(x))
    if isinstance(x, str):
        return F(x)
    raise TypeError("Certificate inputs must be integers, rational strings or Fraction, not floats.")


def _down(x):
    return F((x.numerator * DEN) // x.denominator, DEN)


def _up(x):
    return -_down(-x)


@dataclass(frozen=True)
class Interval:
    lo: F
    hi: F

    def __post_init__(self):
        low, high = rational(self.lo), rational(self.hi)
        if low > high:
            raise ValueError("Reversed interval")
        object.__setattr__(self, "lo", _down(low))
        object.__setattr__(self, "hi", _up(high))

    @classmethod
    def point(cls, x):
        q = rational(x)
        return cls(q, q)

    def __add__(self, other):
        if not isinstance(other, Interval):
            other = Interval.point(other)
        return Interval(self.lo + other.lo, self.hi + other.hi)

    __radd__ = __add__

    def __neg__(self):
        return Interval(-self.hi, -self.lo)

    def __sub__(self, other):
        return self + (-other if isinstance(other, Interval) else -rational(other))

    def __mul__(self, q):
        q = rational(q)
        return Interval(self.lo*q, self.hi*q) if q >= 0 else Interval(self.hi*q, self.lo*q)

    __rmul__ = __mul__

    def as_dict(self):
        return {"lower_rational": str(self.lo), "upper_rational": str(self.hi),
                "lower_display": float(self.lo), "upper_display": float(self.hi),
                "width_display": float(self.hi-self.lo)}


def _unit_log(x):
    """Exact atanh-series enclosure for 1 <= x <= 2 (no libm calls)."""
    assert 1 <= x <= 2
    t = (x-1)/(x+1)
    power, total = t, F(0)
    for j in range(TERMS):
        total += power/(2*j+1)
        power *= t*t
    remainder = 2*power/((2*TERMS+1)*(1-t*t))
    return Interval(2*total, 2*total+remainder)


@lru_cache(maxsize=1)
def log_two():
    return _unit_log(F(2))


def log_interval(x):
    """Enclose log of an exact positive rational by dyadic reduction and series."""
    x = rational(x)
    if x <= 0:
        raise ValueError("log requires a positive argument")
    p, q = x.numerator, x.denominator
    k = p.bit_length()-q.bit_length()
    if (p < (q << k)) if k >= 0 else ((p << (-k)) < q):
        k -= 1
    rn, rd = (p, q << k) if k >= 0 else (p << (-k), q)
    mantissa, rem = divmod(rn << BITS, rd)
    lo = F(mantissa, DEN)
    hi = F(mantissa + bool(rem), DEN)
    assert 1 <= lo <= hi <= 2
    left, right = _unit_log(lo), _unit_log(hi)
    return Interval(left.lo, right.hi) + k*log_two()


def _atan_interval(x, terms=48):
    power, total = x, F(0)
    for k in range(terms):
        total += (-1)**k*power/(2*k+1)
        power *= x*x
    next_term = (-1)**terms*power/(2*terms+1)
    return Interval(min(total, total+next_term), max(total, total+next_term))


@lru_cache(maxsize=1)
def pi_interval():
    # Machin identity; alternating-series next-term bounds are exact rationals.
    return 16*_atan_interval(F(1,5)) - 4*_atan_interval(F(1,239))


@lru_cache(maxsize=4096)
def log_factorial_interval(n):
    if not isinstance(n, (int, np.integer)) or n < 0:
        raise ValueError("Factorial requires a nonnegative integer")
    n = int(n)
    if n < 256:
        return log_interval(F(math.factorial(n)))
    # Robbins' exact two-sided factorial inequality, not an asymptotic equality.
    pi = pi_interval()
    log2pi = Interval(log_interval(2*pi.lo).lo, log_interval(2*pi.hi).hi)
    leading = F(2*n+1,2)*log_interval(F(n)) - F(n) + F(1,2)*log2pi
    return leading + Interval(F(1,12*n+1), F(1,12*n))


def exact_dual_check(weights):
    """Check W1=W^T1=0 and sym(W)>=0 by exact Schur elimination, O(n^3)."""
    w = [[rational(x) for x in row] for row in weights]
    n = len(w)
    if not n or any(len(row) != n for row in w):
        raise ValueError("A nonempty square rational matrix is required")
    if any(sum(row) != 0 for row in w) or any(sum(w[i][j] for i in range(n)) != 0 for j in range(n)):
        raise ValueError("Witness is not exactly centered on both sides")
    s = [[(w[i][j]+w[j][i])/2 for j in range(n)] for i in range(n)]
    pivots = []
    for k in range(n):
        d = s[k][k]
        if d < 0:
            raise ValueError("Witness symmetric part is not PSD")
        if d == 0:
            if any(s[k][j] != 0 for j in range(k+1,n)):
                raise ValueError("Zero diagonal with nonzero residual row is not PSD")
            continue
        pivots.append(d)
        for i in range(k+1,n):
            for j in range(i,n):
                s[i][j] -= s[i][k]*s[k][j]/d
                s[j][i] = s[i][j]
    return {"valid": True, "symmetric_rank":len(pivots), "positive_pivots":[str(p) for p in pivots]}


def _validate(counts, exposures, weights, gain_upper):
    n = len(weights)
    if np.asarray(counts).shape != (n,n) or np.asarray(exposures).shape != (n,n):
        raise ValueError("Counts, exposures and witness must have the same square shape")
    w = [[rational(x) for x in row] for row in weights]
    t = [[rational(x) for x in row] for row in exposures]
    raw = np.asarray(counts, dtype=object)
    nn = np.zeros((n,n),dtype=np.int64)
    for i in range(n):
        for j in range(n):
            value=raw[i,j]
            if not isinstance(value,(int,np.integer)) or not 0<=value<=np.iinfo(np.int64).max:
                raise ValueError("Counts must be exact nonnegative integers within int64 range")
            nn[i,j]=int(value)
    h = [None if x is None else rational(x) for x in gain_upper]
    if len(h) != n:
        raise ValueError("One external diagonal upper bound per node is required")
    dual = exact_dual_check(w)
    for i in range(n):
        if t[i][i] != 0 or nn[i,i] != 0:
            raise ValueError("This operator takes offdiagonal counts and external self-log bounds")
        if h[i] is None and w[i][i] != 0:
            raise ValueError("Unbounded gain with positive dual diagonal cannot certify")
        for j in range(n):
            if t[i][j] < 0 or (t[i][j] == 0 and nn[i,j] != 0):
                raise ValueError("Invalid exposure/count pair")
            if i != j and t[i][j] == 0 and w[i][j] != 0:
                raise ValueError("A missing offdiagonal entry must have zero witness coefficient")
    return nn,t,w,h,dual


def lower_bound_interval(counts, exposures, weights, gain_upper):
    """Enclose a VALID lower bound on inf_null log(Q/P), with Gamma(1,1) Q.

    Return None if N+W<0 for any observed cell: the conjugate is infinite.
    Every observed cell enters the calculation, even when its weight is zero.
    """
    nn,t,w,h,dual = _validate(counts,exposures,weights,gain_upper)
    answer = Interval.point(0)
    for i in range(len(w)):
        if h[i] is not None:
            answer -= Interval.point(w[i][i]*h[i])
        for j in range(len(w)):
            if i == j or t[i][j] == 0:
                continue
            count = int(nn[i,j])
            a = F(count)+w[i][j]
            if a < 0:
                return None, dual
            c = log_factorial_interval(count)-(count+1)*log_interval(1+t[i][j])
            term = c
            if a > 0:
                term += Interval.point(a)-a*log_interval(a/t[i][j])
            answer += term
    return answer,dual


def floating_lower_bound(theta,counts,exposures,weights,gain_upper):
    n=np.asarray(counts,float);t=np.asarray(exposures,float);w=np.asarray(weights,float)
    h=np.asarray([0 if v is None else float(v) for v in gain_upper])
    mask=t>0
    a=n[mask]+theta*w[mask]
    if np.any(a<0):
        return -math.inf
    c=gammaln(n[mask]+1)-(n[mask]+1)*np.log1p(t[mask])
    v=c+a
    positive=a>0
    v[positive]-=a[positive]*np.log(a[positive]/t[mask][positive])
    return float(v.sum()-theta*np.dot(np.diag(w),h))


def search_scale(counts,exposures,base_weights,gain_upper,denominator=10**6):
    """Float64 concave scalar search; returned rational scale is checked later."""
    exact_counts,_,_,_,_ = _validate(counts,exposures,base_weights,gain_upper)
    n=np.asarray(counts,float);t=np.asarray(exposures,float);w=np.asarray(base_weights,float)
    neg=(w<0)&(t>0)
    if not np.any(neg):
        # A centered nonzero supported witness must normally have negative terms.
        return F(0),{"status":"NO_NEGATIVE_OBSERVED_COEFFICIENT","float_scale":0.0}
    maximum=float(np.min(n[neg]/(-w[neg])))
    objective=lambda x:-floating_lower_bound(x,n,t,w,gain_upper)
    if maximum==0:
        best=0.0
    else:
        result=minimize_scalar(objective,bounds=(0,maximum),method="bounded",
                               options={"xatol":1e-10,"maxiter":200})
        candidates=[0.0,float(result.x),maximum]
        best=min(candidates,key=objective)
    scale=F(math.floor(best*denominator),denominator)
    # Enforce the conjugate domain using exact integers/rationals after search.
    for i in range(len(w)):
        for j in range(len(w)):
            q=rational(base_weights[i][j])
            if i!=j and q<0:
                scale=min(scale,F(int(exact_counts[i,j]))/(-q))
    return scale,{"status":"CANDIDATE_ONLY","float_scale":best,
                  "float_objective":-objective(float(scale)),"scale_maximum":maximum}


def certify(counts,exposures,base_weights,gain_upper,alpha="1/20"):
    """One-sided sound decision; INCONCLUSIVE is never a feasibility assertion."""
    alpha=rational(alpha)
    if not 0<alpha<1:
        raise ValueError("alpha must lie strictly between zero and one")
    scale,search=search_scale(counts,exposures,base_weights,gain_upper)
    weights=[[scale*rational(v) for v in row] for row in base_weights]
    bound,dual=lower_bound_interval(counts,exposures,weights,gain_upper)
    threshold=log_interval(1/alpha)
    reject=bound is not None and bound.lo>=threshold.hi
    return {"status":"REJECT_MODEL_FAMILY" if reject else "INCONCLUSIVE",
            "alpha":str(alpha),"scale":str(scale),"witness":[[str(v) for v in row] for row in weights],
            "dual_check":dual,"search":search,
            "lower_bound":None if bound is None else bound.as_dict(),
            "threshold":threshold.as_dict(),"certified_margin":None if bound is None else float(bound.lo-threshold.hi),
            "numerator":"fixed independent Gamma(1,1) priors, all observed offdiagonal cells",
            "arithmetic":"rational outward enclosures; not proof-assistant verified"}


def path_stress(nodes):
    if nodes<3:
        raise ValueError("At least three path vertices required")
    z=[[F(0) for _ in range(nodes)] for _ in range(nodes)]
    for i in range(nodes-1):
        z[i][i]+=1;z[i+1][i+1]+=1;z[i][i+1]-=1;z[i+1][i]-=1
    r=F(1,nodes-1)
    z[0][0]-=r;z[-1][-1]-=r;z[0][-1]+=r;z[-1][0]+=r
    return z
