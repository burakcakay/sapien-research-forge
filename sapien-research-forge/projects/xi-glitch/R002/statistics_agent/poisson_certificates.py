"""Anytime Poisson confidence operators and a discovery/validation witness test.

Theorems and assumptions are in STATISTICS_R002.md. Numeric roots and floating
objectives are implementation estimates, not outward-rounded certificates.
"""
from __future__ import annotations

from dataclasses import dataclass
import math
import numpy as np
from scipy.optimize import brentq
from scipy.special import gammaln


def _arrays(counts, exposures):
    n, t = np.broadcast_arrays(np.asarray(counts, float), np.asarray(exposures, float))
    if np.any(~np.isfinite(n)) or np.any(n < 0) or np.any(n != np.floor(n)):
        raise ValueError("Counts must be finite nonnegative integers.")
    if np.any(~np.isfinite(t)) or np.any(t < 0) or np.any((t == 0) & (n > 0)):
        raise ValueError("Exposures must be nonnegative; positive count requires exposure.")
    return n, t


def mixture_constants(counts, exposures, shape=1.0, prior_exposure=1.0):
    n, t = _arrays(counts, exposures)
    a, b = np.broadcast_arrays(np.asarray(shape, float), np.asarray(prior_exposure, float))
    if np.any(a <= 0) or np.any(b <= 0) or np.any(~np.isfinite(a+b)):
        raise ValueError("Fixed Gamma shape and rate must be finite and positive.")
    return a*np.log(b)+gammaln(a+n)-gammaln(a)-(a+n)*np.log(b+t)


def joint_log_mixture(log_rates, counts, exposures, shape=1.0, prior_exposure=1.0):
    """Log Q(data)/P_rate(data); one JOINT e-process, not marginal union bounds."""
    n, t = _arrays(counts, exposures)
    ell = np.broadcast_to(np.asarray(log_rates, float), n.shape)
    if np.any(~np.isfinite(ell)):
        raise ValueError("Supply finite log rates; zeros are limiting boundaries.")
    c = mixture_constants(n, t, shape, prior_exposure)
    # Unobserved terms are identically zero even if their candidate rates are huge.
    mask = t > 0
    return float(np.sum(c[mask]+t[mask]*np.exp(ell[mask])-n[mask]*ell[mask]))


def joint_gradient_hessian_diagonal(log_rates, counts, exposures):
    n, t = _arrays(counts, exposures)
    ell = np.broadcast_to(np.asarray(log_rates, float), n.shape)
    r = np.zeros_like(t)
    mask = t > 0
    r[mask] = t[mask]*np.exp(ell[mask])
    return r-n, r


def marginal_log_interval(count, exposure, alpha=.05, shape=1.0, prior_exposure=1.0):
    """Numerical endpoints of a time-uniform SINGLE-edge interval.

    For simultaneous marginal intervals allocate alpha_e with sum <= alpha.
    Do not independently use alpha=.05 on every adaptively selected edge.
    """
    n, t = _arrays([count], [exposure])
    n, t = float(n[0]), float(t[0])
    if not 0 < alpha < 1:
        raise ValueError("alpha must lie in (0,1).")
    if t == 0:
        return (-math.inf, math.inf)
    c = float(mixture_constants([n], [t], shape, prior_exposure)[0])
    threshold = math.log(1/alpha)
    if n == 0:
        upper = (threshold-c)/t
        return (-math.inf, math.log(upper))
    def f(ell):
        if ell > 700:
            return math.inf
        return c+t*math.exp(ell)-n*ell-threshold
    centre = math.log(n/t)
    lo, hi = centre-1, centre+1
    while f(lo) < 0:
        lo -= max(1, centre-lo)
    while f(hi) < 0:
        hi += max(1, hi-centre)
    return (float(brentq(f, lo, centre)), float(brentq(f, centre, hi)))


def projected_unobserved_offset(weights, observed, lower, upper):
    """Supremum of missing contributions to a necessary linear log-rate test.

    True PSD implies sum observed w*ell + returned_offset >= 0.
    A +infinity result means this witness cannot reject without more calibration.
    """
    w, obs, low, high = np.broadcast_arrays(
        np.asarray(weights, float), np.asarray(observed, bool),
        np.asarray(lower, float), np.asarray(upper, float))
    if np.any(low > high):
        raise ValueError("Invalid calibration bounds.")
    missing = ~obs
    terms = []
    for wi, li, ui in zip(w[missing], low[missing], high[missing]):
        if wi > 0:
            terms.append(wi*ui)
        elif wi < 0:
            terms.append(wi*li)
    return float(sum(terms))


@dataclass
class WitnessResult:
    log_e: float
    null_loglik_sup: float
    numerator_loglik: float
    multiplier: float | None
    null_rates: list[float]
    status: str
    constraint_residual: float | None


def holdout_witness(counts, exposures, weights, alternative_log_rates, offset=0.0):
    """Split likelihood e-value against sum weights*log(rate)+offset >= 0.

    Witness, alternative and edge support must be fixed before these validation
    counts, unless justified using a common full-data predictive numerator.
    Unobserved terms must be bounded with projected_unobserved_offset first.
    Returned numeric fit is not a certified optimizer bound.
    """
    n, t = _arrays(counts, exposures)
    w = np.broadcast_to(np.asarray(weights, float), n.shape)
    alt = np.broadcast_to(np.asarray(alternative_log_rates, float), n.shape)
    support = w != 0
    n, t, w, alt = n[support], t[support], w[support], alt[support]
    if np.any(t <= 0) or np.any(~np.isfinite(alt)):
        raise ValueError("Every retained witness term needs positive exposure and finite alternative.")
    if not np.isfinite(offset):
        if offset == math.inf:
            return WitnessResult(0.0, math.nan, math.nan, None, [],
                                 "UNTESTABLE_UNBOUNDED_MISSING_TERMS", None)
        raise ValueError("Offset must be finite or +infinity.")
    if n.size == 0:
        return WitnessResult(math.inf if offset < 0 else 0.0,
                             -math.inf if offset < 0 else 0.0,0.0,None,[],
                             "EMPTY_NULL_BY_CALIBRATION" if offset < 0 else "VACUOUS_WITNESS",
                             offset)
    num = float(np.sum(n*alt-t*np.exp(alt)))
    rates = n/t
    pos = n > 0
    sat = float(np.sum(n[pos]*np.log(rates[pos])-n[pos]))
    # A zero count with a negative coefficient allows its log rate to -infinity
    # and hence a saturated-likelihood null sequence. Never log-clip it.
    if np.any((n == 0) & (w < 0)):
        return WitnessResult(min(0.0,num-sat), sat, num, 0.0, rates.tolist(),
                             "SATURATED_NULL_LIMIT_ZERO_COUNT", None)
    if np.any((n == 0) & (w > 0)):
        g0 = -math.inf
    else:
        g0 = float(np.dot(w, np.log(rates))+offset)
    if g0 >= 0:
        return WitnessResult(min(0.0,num-sat),sat,num,0.0,rates.tolist(),
                             "UNCONSTRAINED_MLE_IN_NULL", g0)
    def g(eta):
        adjusted = n+eta*w
        if np.any(adjusted <= 0):
            # At eta=0, positive-weight zero counts have constraint -infinity.
            if eta == 0:
                return -math.inf
            return math.inf
        return float(np.dot(w,np.log(adjusted/t))+offset)
    negatives = w < 0
    if np.any(negatives):
        bound = float(np.min(n[negatives]/(-w[negatives])))
        upper = float(np.nextafter(bound, 0))
        if not g(upper) > 0:
            raise ArithmeticError("Numerical boundary too close; use higher precision.")
    else:
        upper = 1.0
        while g(upper) < 0:
            upper *= 2
    eta = float(brentq(g,0.0,upper,xtol=1e-13,rtol=1e-13))
    fitted=(n+eta*w)/t
    sup=float(np.sum(n*np.log(fitted)-t*fitted))
    return WitnessResult(num-sup,sup,num,eta,fitted.tolist(),
                         "NUMERIC_CONSTRAINED_MLE",g(eta))


def witness_dual_upper(counts,exposures,weights,multiplier,offset=0.0):
    """Analytic null-loglik upper bound at any feasible multiplier.

    Evaluated here in floating arithmetic; root R002/core provides rational
    outward enclosures for the general Fenchel/PSD certificate.
    """
    n,t=_arrays(counts,exposures)
    w=np.broadcast_to(np.asarray(weights,float),n.shape)
    eta=float(multiplier)
    if eta<0 or np.any(t<=0):
        raise ValueError("Need eta>=0 and positive exposures.")
    adjusted=n+eta*w
    if np.any(adjusted<0):
        return math.inf
    positive=adjusted>0
    return float(np.sum(adjusted[positive]*np.log(adjusted[positive]/t[positive])
                        -adjusted[positive])+eta*offset)
