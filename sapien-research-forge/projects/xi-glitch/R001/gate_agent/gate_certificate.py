#!/usr/bin/env python3
"""Exact operational identifiability and leakage-robust evidence certificates.

All example numbers are synthetic. No participant data and no physical-channel
measurements are used. Standard library only; deterministic Fraction arithmetic.
"""
from fractions import Fraction as F
from itertools import product
from math import comb
from pathlib import Path
import json
import platform
import time


def copying_kernel(labels, signal):
    """A source-dependent signal, otherwise an independent uniform report."""
    assert labels >= 2 and 0 <= signal <= 1
    return [[signal * (i == j) + (1 - signal) / labels
             for j in range(labels)] for i in range(labels)]


def combined_signal(leak, hidden):
    return leak + (1 - leak) * hidden


def success_bound(clean_bound, leakage_bound):
    """Worst-case contamination of a WHOLE preregistered success event."""
    assert 0 <= clean_bound <= 1 and 0 <= leakage_bound <= 1
    return leakage_bound + (1 - leakage_bound) * clean_bound


def e_factor(outcome, null_bound, alternative):
    """Predictable alternative >= conditional null bound, both strictly inside (0,1)."""
    assert outcome in (0, 1) and 0 < null_bound < 1
    assert null_bound <= alternative < 1
    return alternative / null_bound if outcome else (1 - alternative) / (1 - null_bound)


def unexplained_fraction_lower(true_success_rate, clean_bound, leakage_bound):
    b = success_bound(clean_bound, leakage_bound)
    if b == 1:
        return F(0)
    return max(F(0), (true_success_rate - b) / (1 - b))


def binomial_upper_tail(n, successes, probability):
    return sum(F(comb(n, k)) * probability ** k * (1 - probability) ** (n - k)
               for k in range(successes, n + 1))


def to_record(value):
    return {'exact': str(value), 'float': float(value)}


def main():
    start = time.perf_counter()
    # Full source/report law, not merely an equal summary statistic.
    hidden_only = copying_kernel(4, F(3, 5))
    leakage_only = copying_kernel(4, F(3, 5))
    assert hidden_only == leakage_only
    for row in hidden_only:
        assert sum(row) == 1
    # Continuum of observationally equivalent decompositions of total signal 3/5.
    equivalent_parameters = []
    for leak in [F(0), F(1, 5), F(2, 5), F(3, 5)]:
        hidden = (F(3, 5) - leak) / (1 - leak)
        assert combined_signal(leak, hidden) == F(3, 5)
        assert copying_kernel(4, combined_signal(leak, hidden)) == hidden_only
        equivalent_parameters.append({'leak': str(leak), 'hidden': str(hidden)})
    # Any finite age-response curve is identically mimicked by an ordinary leak curve.
    for gate in [F(i, 10) for i in range(11)]:
        assert copying_kernel(4, combined_signal(F(0), gate)) == copying_kernel(4, combined_signal(gate, F(0)))
    q, eps = F(1, 100), F(1, 20)
    b = success_bound(q, eps)
    n, successes, alternative = 100, 15, F(3, 20)
    fixed_e = (alternative / b) ** successes * ((1 - alternative) / (1 - b)) ** (n - successes)
    # Exact optional-stopping validation on all finite binary paths. This is a
    # bounded implementation check; the general statement is proved in the note.
    horizon, null, alt, threshold = 12, F(1, 4), F(1, 2), F(20)
    expected_end = F(0)
    crossing_probability = F(0)
    path_count = 0
    for path in product((0, 1), repeat=horizon):
        value = F(1)
        max_value = value
        path_probability = F(1)
        for x in path:
            value *= e_factor(x, null, alt)
            max_value = max(max_value, value)
            path_probability *= null if x else 1 - null
        expected_end += path_probability * value
        crossing_probability += path_probability * (max_value >= threshold)
        path_count += 1
    assert expected_end == 1
    assert crossing_probability <= 1 / threshold
    # It is a supermartingale at *every* smaller conditional Bernoulli rate.
    for actual in [F(i, 100) for i in range(26)]:
        expected_factor = actual * e_factor(1, null, alt) + (1 - actual) * e_factor(0, null, alt)
        assert expected_factor <= 1
    leakage_explanation = (alternative - q) / (1 - q)
    result = {
        'status': 'VERIFIED_EXACT_ARITHMETIC_IMPLEMENTATION_CHECKS',
        'physical_evidence': False,
        'random_seed': None,
        'random_seed_reason': 'No random operations; exact enumeration and rational arithmetic.',
        'kernel': [[str(x) for x in row] for row in hidden_only],
        'observational_total_variation': '0',
        'equivalent_decompositions': equivalent_parameters,
        'illustrative_leakage_bound': str(eps),
        'illustrative_clean_full_pipeline_bound': str(q),
        'null_success_bound': str(b),
        'illustrative_n': n,
        'illustrative_successes': successes,
        'fixed_sample_tail_independent_bernoulli': to_record(binomial_upper_tail(n, successes, b)),
        'e_value_predictable_alternative': to_record(fixed_e),
        'optional_stopping_enumeration': {
            'horizon': horizon, 'number_of_paths': path_count,
            'null_rate': str(null), 'alternative': str(alt), 'threshold': str(threshold),
            'expected_final_e': str(expected_end),
            'crossing_probability': to_record(crossing_probability),
            'ville_bound': str(1 / threshold)},
        'multiple_search_example': {
            'single_candidate_rate': '1/1000', 'number_of_candidates': 100,
            'probability_any_match_if_independent': to_record(1 - (1 - F(1, 1000)) ** 100),
            'union_bound_without_independence': '1/10'},
        'leakage_rate_explaining_true_success_0.15': to_record(leakage_explanation),
        'unexplained_fraction_if_true_rate_0.15_and_leakage_le_0.05': to_record(unexplained_fraction_lower(alternative, q, eps)),
        'python_version': platform.python_version(),
        'runtime_seconds': time.perf_counter() - start,
    }
    out = Path(__file__).resolve().parent / 'gate_certificate_results.json'
    out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({k:v for k,v in result.items() if k not in ['fixed_sample_tail_independent_bernoulli','multiple_search_example']},ensure_ascii=False,indent=2))


if __name__ == '__main__':
    main()
