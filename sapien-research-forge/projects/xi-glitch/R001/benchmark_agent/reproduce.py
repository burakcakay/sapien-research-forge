#!/usr/bin/env python3
"""Independent, synthetic replication of XI-GEO-001; no human/physical data.

Run: OPENBLAS_NUM_THREADS=1 python reproduce.py
Original canon numerical values have no archived seed or raw matrix and are not
claimed to be exactly replicated. Every array used here is saved in raw_data.npz.
"""
from __future__ import annotations

import csv
import hashlib
import json
import os
import platform
import time
from pathlib import Path

import numpy as np
import scipy
from scipy.sparse.csgraph import connected_components, shortest_path

SEED = 20261207
ROOT = Path(__file__).resolve().parent


def center(a):
    """Double centering in O(n^2); preserves float64 precision."""
    return a - a.mean(0, keepdims=True) - a.mean(1, keepdims=True) + a.mean()


def squared_distances(x):
    return np.sum((x[:, None, :] - x[None, :, :]) ** 2, axis=2)


def diagnose_log_channel(log_c, relative_tol=1e-10):
    """Complete-positive-matrix Gaussian separable-gain membership diagnostic.

    T = J log(C) J must be symmetric positive semidefinite. Symmetry is
    equivalent to every reciprocal log-cycle sum being zero. PSD alone of
    sym(T) is insufficient. A statistical noise model must replace this
    numerical tolerance before application to measurements.
    """
    log_c = np.asarray(log_c, dtype=np.float64)
    if log_c.ndim != 2 or log_c.shape[0] != log_c.shape[1]:
        raise ValueError("A square complete log-channel matrix is required")
    if not np.isfinite(log_c).all():
        raise ValueError("Every log-channel entry must be finite")
    n = len(log_c)
    t = center(log_c)
    k = (t + t.T) / 2
    spectrum, vectors = np.linalg.eigh(k)
    scale = max(1.0, np.linalg.norm(k, 2))
    tol = relative_tol * scale
    a = log_c - log_c.T
    q = a.mean(1)
    reciprocity_residual = a - (q[:, None] - q[None, :])
    d = np.diag(log_c)[:, None] + np.diag(log_c)[None, :] - log_c - log_c.T
    alpha = (np.diag(log_c) + q) / 2
    beta = (np.diag(log_c) - q) / 2
    model_log_c = alpha[:, None] + beta[None, :] - d / 2
    return {
        "distance_squared": d,
        "gram": k,
        "spectrum": spectrum,
        "coordinates_positive_part": vectors[:, spectrum > tol] * np.sqrt(spectrum[spectrum > tol]),
        "alpha_recovered": alpha,
        "beta_recovered": beta,
        "reciprocity_residual": reciprocity_residual,
        "reciprocity_residual_max": float(np.abs(reciprocity_residual).max()),
        "gram_min_eigenvalue": float(spectrum[0]),
        "positive_rank_at_tolerance": int(np.count_nonzero(spectrum > tol)),
        "negative_rank_at_tolerance": int(np.count_nonzero(spectrum < -tol)),
        "membership_at_tolerance": bool(spectrum[0] >= -tol and np.abs(reciprocity_residual).max() <= tol),
        "log_reconstruction_max_error": float(np.abs(model_log_c - log_c).max()),
        "numerical_tolerance": float(tol),
        "n": n,
    }


def summarize_diagnostic(r):
    return {k: v for k, v in r.items() if not isinstance(v, np.ndarray)}


def make_model(n, d, rng):
    x = rng.normal(size=(n, d)) * (0.6 / np.sqrt(d))
    alpha = rng.uniform(-4, 4, n)
    beta = rng.uniform(-4, 4, n)
    dsq = squared_distances(x)
    log_c = alpha[:, None] + beta[None, :] - dsq / 2
    return x, alpha, beta, dsq, log_c


def rmse(a):
    return float(np.sqrt(np.mean(np.asarray(a) ** 2)))


def spectral_norm_symmetric(a):
    return float(np.max(np.abs(np.linalg.eigvalsh((a + a.T) / 2))))


def graph_cycle_diagnostic(log_c, mask):
    """Reciprocity cycles on an undirected, reciprocally measured edge set."""
    n = len(log_c)
    ii, jj = np.where(np.triu(mask, 1))
    b = np.zeros((len(ii), n))
    b[np.arange(len(ii)), ii] = 1
    b[np.arange(len(ii)), jj] = -1
    y = log_c[ii, jj] - log_c[jj, ii]
    q = np.linalg.lstsq(b, y, rcond=None)[0]
    residual = y - b @ q
    components = int(connected_components(mask.astype(float), directed=False, return_labels=False))
    return {
        "edges": len(ii),
        "components": components,
        "cycle_dimension": len(ii) - n + components,
        "cycle_residual_norm": float(np.linalg.norm(residual)),
    }


def main():
    start = time.perf_counter()
    rng = np.random.default_rng(SEED)
    raw = {}
    clean_rows = []
    configurations = [(8, 3), (32, 1), (32, 3), (128, 3), (128, 8), (256, 3), (256, 16)]
    cases = {}
    for n, d in configurations:
        key = f"n{n}_d{d}"
        x, alpha, beta, dsq, log_c = make_model(n, d, rng)
        cases[key] = (x, alpha, beta, dsq, log_c)
        for field, arr in zip(["x", "alpha", "beta", "D2", "logC"], cases[key]):
            raw[f"{key}_{field}"] = arr
        t = time.perf_counter()
        result = diagnose_log_channel(log_c)
        invariant_rmse = rmse(result["distance_squared"] - dsq)
        naive_distance = -(log_c + log_c.T)
        np.fill_diagonal(naive_distance, 0)
        row = {
            "case": key,
            "n": n,
            "true_dimension": d,
            "recovered_rank": result["positive_rank_at_tolerance"],
            "max_distance_squared_error": float(np.abs(result["distance_squared"] - dsq).max()),
            "invariant_distance_rmse": invariant_rmse,
            "uncalibrated_baseline_distance_rmse": rmse(naive_distance - dsq),
            "cycle_residual_max": result["reciprocity_residual_max"],
            "min_gram_eigenvalue": result["gram_min_eigenvalue"],
            "diagnostic_seconds": time.perf_counter() - t,
            "membership": result["membership_at_tolerance"],
        }
        clean_rows.append(row)
        raw[f"{key}_gram_recovered"] = result["gram"]
        raw[f"{key}_spectrum_recovered"] = result["spectrum"]
        assert result["membership_at_tolerance"]
        assert result["positive_rank_at_tolerance"] == d
        assert row["max_distance_squared_error"] < 1e-12

    noise_rows = []
    noise_summary = []
    replicates = 24
    for case in ["n8_d3", "n32_d3", "n128_d8"]:
        x, alpha, beta, dsq, log_c = cases[case]
        n = len(x)
        true_k = center(x @ x.T)
        # sigma denotes SD of error in a log channel, not a biological sample count.
        for sigma in [.002, .02, .2]:
            errors = rng.normal(0, sigma, size=(replicates, n, n))
            raw[f"{case}_log_noise_sigma{sigma}"] = errors
            this_group = []
            for rep, error in enumerate(errors):
                obs = log_c + error
                r = diagnose_log_channel(obs)
                kd = r["gram"] - true_k
                bound = spectral_norm_symmetric(error)
                actual = spectral_norm_symmetric(kd)
                epsilon = float(np.abs(error).max())
                distance_error = r["distance_squared"] - dsq
                # Oracle knows the true nuisance log gains. It is a benchmark,
                # not an estimator available under the unknown-gain premise.
                oracle_l = obs - alpha[:, None] - beta[None, :]
                oracle_d = -(oracle_l + oracle_l.T)
                np.fill_diagonal(oracle_d, 0)
                row = {
                    "case": case,
                    "n": n,
                    "sigma_log": sigma,
                    "replicate": rep,
                    "invariant_distance_rmse": rmse(distance_error),
                    "oracle_known_gains_distance_rmse": rmse(oracle_d - dsq),
                    "distance_mse_theory": 4 * sigma * sigma * (n - 1) / n,
                    "gram_operator_error": actual,
                    "gram_bound_sym_noise": bound,
                    "gram_bound_n_epsilon": n * epsilon,
                    "distance_max_error": float(np.abs(distance_error).max()),
                    "distance_bound_4epsilon": 4 * epsilon,
                    "naive_positive_rank": r["positive_rank_at_tolerance"],
                    "noise_certified_positive_eigenvalues": int(np.count_nonzero(r["spectrum"] > bound + 1e-10)),
                }
                assert actual <= bound + 1e-10
                assert row["distance_max_error"] <= 4 * epsilon + 1e-10
                assert np.allclose(kd, center((error + error.T) / 2), atol=1e-12, rtol=0)
                noise_rows.append(row)
                this_group.append(row)
            mses = np.array([r["invariant_distance_rmse"] ** 2 for r in this_group])
            noise_summary.append({
                "case": case,
                "sigma_log": sigma,
                "replicates": replicates,
                "mean_distance_mse": float(mses.mean()),
                "mean_distance_mse_standard_error": float(mses.std(ddof=1) / np.sqrt(replicates)),
                "theoretical_distance_mse": 4 * sigma * sigma * (n - 1) / n,
                "mean_naive_positive_rank": float(np.mean([r["naive_positive_rank"] for r in this_group])),
                "largest_bound_violation": float(max(r["gram_operator_error"] - r["gram_bound_sym_noise"] for r in this_group)),
            })

    # Explicit negative control 1: antisymmetric pair gain invisible to all D/K.
    x, alpha, beta, dsq, log_c = cases["n8_d3"]
    anti = np.zeros_like(log_c)
    anti[0, 1] = .5
    anti[1, 0] = -.5
    bad_cycle_l = log_c + anti
    raw["negative_antisymmetric_logC"] = bad_cycle_l
    bad_cycle = diagnose_log_channel(bad_cycle_l)
    assert np.allclose(bad_cycle["gram"], center(x @ x.T), atol=1e-12)
    assert not bad_cycle["membership_at_tolerance"]
    # Explicit negative control 2: a symmetric pair gain in a null Gram direction.
    _, _, vt = np.linalg.svd(np.column_stack([np.ones(len(x)), x]).T, full_matrices=True)
    v = vt[-1]
    bad_psd_l = log_c - .5 * np.outer(v, v)
    raw["negative_symmetric_logC"] = bad_psd_l
    raw["negative_symmetric_null_direction"] = v
    bad_psd = diagnose_log_channel(bad_psd_l)
    assert abs(bad_psd["gram_min_eigenvalue"] + .5) < 1e-10
    assert not bad_psd["membership_at_tolerance"]
    # Alternative channel is not necessarily rejectable: exp(-r) is also a
    # finite Gaussian Euclidean channel after changing the embedding geometry.
    laplace_l = alpha[:, None] + beta[None, :] - np.sqrt(dsq)
    raw["alternative_laplace_logC"] = laplace_l
    laplace = diagnose_log_channel(laplace_l)
    laplace_coords = laplace["coordinates_positive_part"]
    raw["alternative_laplace_gaussian_embedding"] = laplace_coords
    equivalence_error = float(np.abs(squared_distances(laplace_coords) - laplace["distance_squared"]).max())
    assert laplace["membership_at_tolerance"]
    assert equivalence_error < 1e-10

    # Sparse data: direct distances on reciprocally observed edges plus known
    # self channels; unobserved distances remain unknown. Shortest-path is an
    # explicitly labelled naive baseline, not a justified reconstruction.
    sparse_rows = []
    x, alpha, beta, dsq, log_c = cases["n32_d3"]
    n = len(x)
    for label, p in [("tree", None), ("er_p0.1", .1), ("er_p0.3", .3), ("er_p0.6", .6), ("complete", 1.)]:
        if p is None:
            mask = np.zeros((n, n), bool)
            mask[np.arange(n - 1), np.arange(1, n)] = True
            mask |= mask.T
        else:
            upper = np.triu(rng.uniform(size=(n, n)) < p, 1)
            mask = upper | upper.T
        raw[f"sparse_{label}_mask"] = mask
        observed_log_c = np.where(mask | np.eye(n, dtype=bool), log_c, np.nan)
        raw[f"sparse_{label}_observed_logC"] = observed_log_c
        graph_result = graph_cycle_diagnostic(log_c, mask)
        arbitrary = log_c.copy()
        ii, jj = np.where(np.triu(mask, 1))
        anti_noise = rng.normal(0, .2, len(ii))
        arbitrary[ii, jj] += anti_noise
        arbitrary[jj, ii] -= anti_noise
        raw[f"sparse_{label}_perturbed_logC"] = np.where(mask | np.eye(n, dtype=bool), arbitrary, np.nan)
        perturbed = graph_cycle_diagnostic(arbitrary, mask)
        weighted = np.where(mask, np.sqrt(dsq), np.inf)
        np.fill_diagonal(weighted, 0)
        sp = shortest_path(weighted, directed=False)
        finite = np.isfinite(sp)
        d_on_edges = np.diag(log_c)[:, None] + np.diag(log_c)[None, :] - log_c - log_c.T
        row = {
            "graph": label,
            **graph_result,
            "perturbed_cycle_residual_norm": perturbed["cycle_residual_norm"],
            "observed_edge_distance_max_error": float(np.abs(d_on_edges[mask] - dsq[mask]).max()),
            "shortest_path_baseline_squared_distance_rmse_finite_pairs": rmse((sp ** 2 - dsq)[finite]),
            "unobserved_undirected_pairs": int(n * (n - 1) // 2 - graph_result["edges"]),
            "shortest_path_finite_fraction": float(finite.mean()),
        }
        sparse_rows.append(row)
        if label == "tree":
            assert graph_result["cycle_dimension"] == 0
            assert perturbed["cycle_residual_norm"] < 1e-10

    # A minimal exact symbolic counterexample can be inspected without RNG.
    triangle_x = np.array([[0., 0.], [1., 0.], [0., 1.]])
    triangle_l = -squared_distances(triangle_x) / 2
    triangle_l[0, 1] += .5
    triangle_l[1, 0] -= .5
    raw["exact_triangle_logC"] = triangle_l
    triangle_r = diagnose_log_channel(triangle_l)
    triangle_a = triangle_l - triangle_l.T
    triangle_cycle = float(triangle_a[0, 1] + triangle_a[1, 2] + triangle_a[2, 0])
    assert triangle_cycle == 1.0
    assert np.allclose(triangle_r["spectrum"], [0., 1 / 3, 1.], atol=1e-12)

    np.savez_compressed(ROOT / "raw_data.npz", **raw)
    for name, rows in [("clean_results.csv", clean_rows), ("noise_results.csv", noise_rows), ("sparse_results.csv", sparse_rows)]:
        with (ROOT / name).open("w", newline="") as f:
            w = csv.DictWriter(f, fieldnames=list(rows[0]))
            w.writeheader()
            w.writerows(rows)
    summary = {
        "evidence_level": "VERIFIED: synthetic numerical checks, conditional on explicit mathematical models",
        "seed": SEED,
        "rng": "numpy.random.default_rng/PCG64",
        "dtype": "float64",
        "original_canon_exact_numeric_replication": False,
        "reason": "The canon has no original code, seed or raw data; independently replicate its analytic effect instead.",
        "real_human_or_physical_data_used": False,
        "clean": clean_rows,
        "noise": noise_summary,
        "negative_antisymmetric": summarize_diagnostic(bad_cycle),
        "negative_symmetric": summarize_diagnostic(bad_psd),
        "alternative_laplace": {**summarize_diagnostic(laplace), "gaussian_equivalent_distance_max_error": equivalence_error},
        "exact_triangle": {**summarize_diagnostic(triangle_r), "cycle_012": triangle_cycle, "gram_spectrum": triangle_r["spectrum"].tolist()},
        "sparse": sparse_rows,
        "runtime": {
            "seconds": time.perf_counter() - start,
            "python": platform.python_version(),
            "numpy": np.__version__,
            "scipy": scipy.__version__,
            "platform": platform.platform(),
            "cpu_count_reported": os.cpu_count(),
            "OPENBLAS_NUM_THREADS": os.environ.get("OPENBLAS_NUM_THREADS"),
            "gpu_used": False,
        },
        "raw_array_count": len(raw),
        "raw_data_sha256": hashlib.sha256((ROOT / "raw_data.npz").read_bytes()).hexdigest(),
        "source_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
    }
    (ROOT / "results.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps({"seconds": summary["runtime"]["seconds"], "clean": clean_rows, "negative_controls": [summary["negative_antisymmetric"], summary["negative_symmetric"]], "alternative_laplace": summary["alternative_laplace"], "raw_bytes": (ROOT / "raw_data.npz").stat().st_size}, indent=2))


if __name__ == "__main__":
    main()
