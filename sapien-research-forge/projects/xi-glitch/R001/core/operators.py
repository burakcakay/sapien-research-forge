"""XI-GLITCH R1: conditional inverse geometry and observable gain quotients.

All inputs are dimensionless log transfer intensities, not automatically
probabilities. Mathematical statements and their assumptions are in THEOREMS.md.
No function infers a physical ontology or subjective identity.
"""
from __future__ import annotations

from dataclasses import dataclass
import numpy as np
from scipy.sparse import coo_matrix, csr_matrix
from scipy.sparse.linalg import lsqr


@dataclass(frozen=True)
class FullDiagnostic:
    squared_distances: np.ndarray
    gram: np.ndarray
    eigenvalues: np.ndarray
    skew_residual_max: float
    minimum_eigenvalue: float
    numerical_rank: int
    compatible_with_tolerance: bool


def double_center(a: np.ndarray) -> np.ndarray:
    """J A J, without explicitly constructing J."""
    a = np.asarray(a, dtype=float)
    return a - a.mean(axis=0)[None, :] - a.mean(axis=1)[:, None] + a.mean()


def full_diagnostic(log_channel: np.ndarray, tolerance: float = 1e-9) -> FullDiagnostic:
    """Exact-model criterion in floating point: J log(C) J symmetric PSD.

    tolerance is numerical, not a statistical confidence level. No zero/negative
    C may be silently clipped before calling this function.
    """
    l = np.asarray(log_channel, dtype=float)
    if l.ndim != 2 or l.shape[0] != l.shape[1] or len(l) < 2:
        raise ValueError('a square matrix with n >= 2 is required')
    if not np.isfinite(l).all() or tolerance < 0:
        raise ValueError('finite log intensities and nonnegative tolerance required')
    centered = double_center(l)
    k = (centered + centered.T) / 2
    skew_max = float(np.max(np.abs(centered - centered.T)))
    eigenvalues = np.linalg.eigvalsh(k)
    h = np.diag(l)
    d2 = h[:, None] + h[None, :] - l - l.T
    return FullDiagnostic(d2, k, eigenvalues, skew_max,
                          float(eigenvalues[0]),
                          int(np.count_nonzero(eigenvalues > tolerance)),
                          bool(skew_max <= tolerance and eigenvalues[0] >= -tolerance))


def _validated_edges(n_rows: int, n_cols: int, edges):
    if n_rows < 1 or n_cols < 1:
        raise ValueError('positive vertex counts required')
    edge_list = []
    for i, j in edges:
        if int(i) != i or int(j) != j:
            raise ValueError('edge indices must be integers')
        edge_list.append((int(i), int(j)))
    if len(set(edge_list)) != len(edge_list):
        raise ValueError('duplicate edges must be aggregated with their noise model first')
    if any(not (0 <= i < n_rows and 0 <= j < n_cols) for i, j in edge_list):
        raise ValueError('edge index out of range')
    return edge_list


def incidence(n_rows: int, n_cols: int, edges) -> csr_matrix:
    """Oriented incidence: nuisance potentials are (alpha, -beta)."""
    edges = _validated_edges(n_rows, n_cols, edges)
    m = len(edges)
    rows = np.repeat(np.arange(m), 2)
    cols = np.array([[i, n_rows+j] for i, j in edges], dtype=int).reshape(-1)
    vals = np.tile(np.array([1, -1], dtype=np.int64), m)
    return coo_matrix((vals, (rows, cols)), shape=(m, n_rows+n_cols)).tocsr()


def cycle_basis(n_rows: int, n_cols: int, edges):
    """Return sparse integer maximal gain invariants Q and graph metadata.

    Q has one row per fundamental cycle, and Q @ B == 0 exactly in
    integer arithmetic. Equality of Q @ logC for two observations on the same
    support is necessary and sufficient for row/column gain equivalence.
    All vertices, including isolated ones, count in components.
    """
    edges = _validated_edges(n_rows, n_cols, edges)
    nv = n_rows+n_cols
    parent = list(range(nv))
    def find(u):
        while parent[u] != u:
            parent[u] = parent[parent[u]]
            u = parent[u]
        return u
    tree = [[] for _ in range(nv)]
    chords = []
    for e, (i, j) in enumerate(edges):
        u, v = i, n_rows+j
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[rv] = ru
            tree[u].append((v, e, 1))
            tree[v].append((u, e, -1))
        else:
            chords.append((e, u, v))
    components = len({find(u) for u in range(nv)})
    rr, cc, vv = [], [], []
    for k, (chord, start, target) in enumerate(chords):
        previous = {start: None}
        stack = [start]
        while target not in previous:
            u = stack.pop()
            for v, e, sign in tree[u]:
                if v not in previous:
                    previous[v] = (u, e, sign)
                    stack.append(v)
        rr.append(k); cc.append(chord); vv.append(1)
        v = target
        while v != start:
            u, e, sign = previous[v]
            rr.append(k); cc.append(e); vv.append(-sign)
            v = u
    q = coo_matrix((np.array(vv, dtype=np.int64), (rr, cc)),
                   shape=(len(chords), len(edges)), dtype=np.int64).tocsr()
    return q, {'vertices': nv, 'edges': len(edges), 'components': components,
               'nuisance_rank': nv-components,
               'invariant_count': len(edges)-nv+components,
               'cycle_nnz': int(q.nnz)}


def gain_residual(n_rows: int, n_cols: int, edges, log_values: np.ndarray,
                  tolerance: float = 1e-12):
    """Orthogonal quotient P_E logC = (I-B B^+)logC via sparse LSQR.

    Intended for moderate numerical precision; returned convergence diagnostics
    must be checked. A basis with integer coefficients is in cycle_basis().
    """
    b = incidence(n_rows, n_cols, edges)
    y = np.asarray(log_values, dtype=float)
    if y.shape != (b.shape[0],) or not np.isfinite(y).all():
        raise ValueError('one finite value per edge required')
    fit = lsqr(b, y, atol=tolerance, btol=tolerance, iter_lim=max(100, 10*b.shape[1]))
    return y-b@fit[0], {'stop_code': int(fit[1]), 'iterations': int(fit[2]),
                        'residual_norm': float(fit[3])}


def two_scale_squared_distances(log_c1, log_c2, coupling1: float, coupling2: float):
    """Identify observed squared distances IF gains are stable and scales known.

    log C_ij(lambda) = alpha_i + beta_j - lambda*D_ij^2/2.
    This conditional measurement design does not imply an available biological
    or physical intervention for an unknown channel.
    """
    if (not np.isfinite([coupling1,coupling2]).all() or
            min(coupling1,coupling2) <= 0 or coupling1 == coupling2):
        raise ValueError('distinct positive finite coupling scales required')
    a, b = np.asarray(log_c1, dtype=float), np.asarray(log_c2, dtype=float)
    if a.shape != b.shape or not np.isfinite(a).all() or not np.isfinite(b).all():
        raise ValueError('matched finite observation arrays required; mask missing entries first')
    return -2*(b-a)/(coupling2-coupling1)


def calibrated_anchor_coordinates(anchor_log_channel, log_to_anchors,
                                   log_from_anchors, eigenvalue_floor=1e-12):
    """Recover coordinates and every log C_ii from d+1 calibrated anchors.

    Shapes: (d+1,d+1), (n,d+1), (d+1,n). The model must have dimension <=d,
    anchors must span dimension d, and reciprocal anchor spokes must be known.
    Input includes the true diagonal only for the anchors. n*d sized outputs
    avoid allocating a full n*n matrix. Returns model coordinates up to rigid
    motion, reconstructed self log channels, and anchor diagnostics.
    """
    la=np.asarray(anchor_log_channel,dtype=float)
    to_a=np.asarray(log_to_anchors,dtype=float)
    from_a=np.asarray(log_from_anchors,dtype=float)
    if (la.ndim != 2 or la.shape[0] != la.shape[1] or la.shape[0]<2 or
            to_a.ndim != 2 or from_a.shape != to_a.T.shape or
            to_a.shape[1] != la.shape[0]):
        raise ValueError('incompatible anchor/spoke shapes')
    if not all(np.isfinite(x).all() for x in [la,to_a,from_a]):
        raise ValueError('finite anchor and spoke log intensities required')
    if not np.isfinite(eigenvalue_floor) or eigenvalue_floor < 0:
        raise ValueError('nonnegative finite eigenvalue floor required')
    h=np.diag(la)
    da=h[:,None]+h[None,:]-la-la.T
    ga=(da[1:,0,None]+da[None,0,1:]-da[1:,1:])/2
    ga=(ga+ga.T)/2
    val,vec=np.linalg.eigh(ga)
    if val[0] <= eigenvalue_floor:
        raise ValueError('anchors are not certified affinely independent at this tolerance')
    q=-to_a-from_a.T+h[None,:]
    dual=(np.diag(ga)[None,:]-q[:,1:]+q[:,[0]])/2
    # If A A^T=ga, A=vec*sqrt(val), and dual=A x in row convention.
    coordinates=(dual@vec)/np.sqrt(val)[None,:]
    estimated_h=(coordinates**2).sum(axis=1)-q[:,0]
    return coordinates,estimated_h,{
        'anchor_gram_eigenvalues':val.tolist(),
        'anchor_gram_condition':float(val[-1]/val[0]),
        'assumed_max_dimension':int(len(val)),
        'dimension_prior_was_verified_from_data':False}
