"""Fixed-design finite-count log-channel confidence boxes.

N_e ~ Poisson(t_e C_e) marginally; t_e>0 and the mask are fixed before counts.
Bonferroni uses no independence among observed cells. Zeros are not replaced.
"""
from __future__ import annotations
from dataclasses import dataclass
import numpy as np
from scipy.stats import chi2


@dataclass(frozen=True)
class PoissonLogBox:
    lower_log: np.ndarray
    upper_log: np.ndarray
    lower_rate: np.ndarray
    upper_rate: np.ndarray
    observed: np.ndarray
    per_cell_error: float
    family_error: float
    observed_cells: int
    zero_counts: int


def garwood_rate_interval(counts, exposure, error):
    """Two-sided equal-tailed Poisson rate interval; theoretical coverage>=1-error.

    The upper endpoint uses inverse survival to avoid 1-error/2 cancellation.
    Quantiles are evaluated in float64 by SciPy, not formal interval arithmetic.
    """
    n,t=np.broadcast_arrays(np.asarray(counts),np.asarray(exposure,dtype=float))
    if not np.isfinite(n).all() or (n<0).any() or (n!=np.floor(n)).any():
        raise ValueError('Counts must be finite nonnegative integers')
    if not np.isfinite(t).all() or (t<=0).any():
        raise ValueError('Exposures must be finite and strictly positive')
    if not np.isfinite(error) or not 0<error<1:
        raise ValueError('A fixed per-cell error in (0,1) is required')
    n=n.astype(np.int64)
    lower=np.zeros(n.shape,dtype=float)
    positive=n>0
    lower[positive]=.5*chi2.ppf(error/2,2*n[positive])/t[positive]
    upper=.5*chi2.isf(error/2,2*(n+1))/t
    return lower,upper


def poisson_log_box(counts, exposure, observed, alpha=.05):
    """Return a simultaneous box with coverage>=1-alpha on fixed observed cells.

    Unobserved cells have rate interval [0,infinity] and log interval
    [-infinity,infinity]. An observed zero count has a finite upper endpoint and
    -infinity as its lower log endpoint. No pseudocount or log clipping is used.
    """
    counts=np.asarray(counts)
    exposure=np.asarray(exposure,dtype=float)
    observed=np.asarray(observed,dtype=bool)
    if counts.shape!=exposure.shape or counts.shape!=observed.shape:
        raise ValueError('Counts, exposures and mask must have the same shape')
    if not np.isfinite(alpha) or not 0<alpha<1:
        raise ValueError('Family error alpha must be in (0,1)')
    m=int(observed.sum())
    if m==0:
        raise ValueError('At least one fixed observed cell is required')
    delta=alpha/m
    lower=np.zeros(counts.shape,dtype=float)
    upper=np.full(counts.shape,np.inf)
    lower[observed],upper[observed]=garwood_rate_interval(counts[observed],exposure[observed],delta)
    lower_log=np.full(counts.shape,-np.inf)
    lower_log[lower>0]=np.log(lower[lower>0])
    upper_log=np.log(upper)
    return PoissonLogBox(lower_log,upper_log,lower,upper,observed,delta,alpha,m,
                         int(np.count_nonzero(counts[observed]==0)))


def intersect_self_calibration(box, lower_self=None, upper_self=None):
    """Intersect externally supplied deterministic self-log bounds.

    If calibration is itself random, its failure probability must be accounted
    for separately. This function does not manufacture calibration coverage.
    """
    lo=box.lower_log.copy();hi=box.upper_log.copy()
    if lower_self is not None or upper_self is not None:
        if lower_self is None or upper_self is None:
            raise ValueError('Both self-calibration bounds are needed')
        lower_self=np.asarray(lower_self,dtype=float)
        upper_self=np.asarray(upper_self,dtype=float)
        n=lo.shape[0]
        if lo.shape!=(n,n) or lower_self.shape!=(n,) or upper_self.shape!=(n,):
            raise ValueError('Square channels and one bound per self channel required')
        if np.isnan(lower_self).any() or np.isnan(upper_self).any() or (lower_self>upper_self).any():
            raise ValueError('Ordered calibration bounds required')
        ids=np.arange(n)
        lo[ids,ids]=np.maximum(lo[ids,ids],lower_self)
        hi[ids,ids]=np.minimum(hi[ids,ids],upper_self)
    return lo,hi


def linear_box_range(coefficient, lower, upper):
    """Infimum/supremum of a linear form over a possibly unbounded box.

    Exact zero coefficients are ignored, avoiding 0*infinity. Nonzero entries
    are never discarded by a numerical small-coefficient heuristic.
    """
    c=np.asarray(coefficient)
    lower=np.asarray(lower,dtype=float);upper=np.asarray(upper,dtype=float)
    if c.shape!=lower.shape or c.shape!=upper.shape or not np.isfinite(c).all():
        raise ValueError('Finite coefficients and matching bounds required')
    if np.isnan(lower).any() or np.isnan(upper).any() or (lower>upper).any():
        raise ValueError('Ordered bounds without NaN required')
    pos=c>0;neg=c<0
    infimum=np.sum(c[pos]*lower[pos])+np.sum(c[neg]*upper[neg])
    supremum=np.sum(c[pos]*upper[pos])+np.sum(c[neg]*lower[neg])
    return float(infimum),float(supremum)
