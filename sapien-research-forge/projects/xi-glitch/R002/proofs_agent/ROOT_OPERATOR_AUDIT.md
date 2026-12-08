# Independent audit of the R002 Poisson certificate operator

Date: 2026-12-08. Audited file: `../core/certified_poisson.py`.

Audited SHA-256:

`a8c3451a54367f02935daa701518e2fe675df98ac7a616158613d1f9341b130b`

The audited file was read, not edited, by this reviewer. The mathematical review was accompanied by `root_operator_audit.py`; its actual outputs are in `root_operator_audit_results.json`. This is an independent implementation audit, not proof-assistant verification or an empirical false-positive study.

## Verdict

No unsound rejection path was found in the audited revision under its declared Poisson model, fixed prior, exact input, support, and external-calibration assumptions. The arithmetic enclosure construction and Fenchel signs are sound. One reproducible large-count search bug was reported and corrected by the root before this final revision was audited; the corrected case passes. Unsupported counts are now rejected explicitly before integer casting.

This verdict does not establish that arbitrary supplied data obey a Poisson observation law, that calibration bounds are true, or that data selection/prior choice was prespecified. Those are statistical/model premises outside this scalar arithmetic validator.

## Resolved finding: loss of exact counts in the final search clamp

The original scalar search converted counts to float64 and then used `int(n[i,j])` for its purported exact domain clamp. Integers above $2^{53}$ are not all exactly representable in float64.

A deterministic reproduction used a directed 3-cycle multiplier $W=I-P$, unit exposures on the cycle, counts $N=2^{53}+3=9007199254740995$ on each cycle edge, and external log-product bounds $H_i=-1000$. The old search returned scale $9007199254740996$, giving exact domain slack $N-\theta=-1$ on negative-coefficient cells. The final rational bound validator correctly returned no bound. Consequently this was a **false inconclusive/search-domain bug**, not a false-rejection bug.

The audited revision retains `exact_counts` from input validation and uses those integers in the final scale clamp. The same reproduction now returns scale $9007199254740995$ and exact slack zero, and its lower bound exists. The input validator also now requires exact integer counts within the supported int64 range before casting. The explicit uint64 count $2^{63}$ is rejected with a clear `ValueError`.

## Logarithm enclosure

For positive rational $x=p/q$, the bit-length difference produces either $\lfloor\log_2x\rfloor$ or one larger. The conditional integer comparison corrects the latter case for both nonnegative and negative exponents. Thus $x=2^k r$ with $1\le r<2$.

The mantissa is rounded outward on a dyadic grid before applying the monotone logarithm. Even when its upper rounding reaches 2, the series remains valid. For $t=(r-1)/(r+1)\in[0,1/3]$,

$$\log r=2\sum_{j=0}^{m-1}\frac{t^{2j+1}}{2j+1}+R_m,$$

$$0\le R_m\le\frac{2t^{2m+1}}{(2m+1)(1-t^2)}.$$

The implementation's `power` after $m$ iterations equals $t^{2m+1}$, so its remainder exponent and denominator are correct. Dyadic outward rounding preserves containment through arithmetic, and multiplying the log-2 interval by a negative exponent correctly reverses interval endpoints.

Independent diagnostics checked 74 rational inputs near powers of two, including exponents from $-2048$ to $2048$, mantissas just above 1 and just below 2, and irregular rational ratios. All 220-digit mpmath references were contained. Those comparisons are diagnostics; the preceding exact remainder argument supplies the mathematical enclosure justification.

## Pi and factorial bounds

The Machin identity $\pi=16\arctan(1/5)-4\arctan(1/239)$ and alternating-series next-term enclosure are used correctly. Both arguments lie in $(0,1)$, and subtraction preserves the enclosure with the correct endpoint signs.

For positive integer $n$, Robbins' factorial inequalities imply

$$\left(n+\tfrac12\right)\log n-n+\tfrac12\log(2\pi)+\frac1{12n+1}
<\log(n!)
<\left(n+\tfrac12\right)\log n-n+\tfrac12\log(2\pi)+\frac1{12n}.$$

The implementation encloses these bounds for $n\ge256$, rather than treating Stirling's approximation as equality. For smaller values it computes the integer factorial exactly and encloses its logarithm. The $n=0$ case correctly gives zero.

The audit checked the branch boundary 255/256, neighboring values, and integers up to $10^{50}$ through the standalone factorial function. All high-precision references were enclosed. The count operator's supported input range remains int64; the larger standalone check is only an arithmetic stress test. A fixed precision enclosure may become wide for enormous inputs, which can lose power but cannot produce a false certified sign if the interval code is used as written.

## Exact Schur PSD check

The validator first checks exact zero row and column sums. It then performs symmetric Schur elimination on $\operatorname{sym}W$.

A negative pivot proves non-PSD. A zero pivot with a nonzero remaining row also proves non-PSD, because a PSD matrix with zero diagonal must have zero corresponding row and column. A positive pivot permits the usual exact Schur-complement recursion. The implementation updates the remaining block while preserving the current pivot row, so its in-place update order is correct. The number of positive pivots is the exact rank on accepted inputs.

Independent principal-minor checks on 32 rational centered matrices agreed with every classification and accepted rank. The suite includes singular matrices, independent centered skew terms, and an explicit zero-diagonal/nonzero-row rejection.

## Fenchel expression and every observed cell

For the fixed independent Gamma(1,1) rate mixture, an observed Poisson cell has

$$f_e(L)=T_e e^L-N_eL+\log(N_e!)-(N_e+1)\log(1+T_e).$$

The constant and signs in the implementation agree with the count likelihood ratio $\log(Q/P)$. If $a=N_e+W_e$, the lower-bound contribution is

$$c_e+a-a\log(a/T_e)\quad(a>0),\qquad c_e\quad(a=0).$$

The negative-domain case $a<0$ has infinite conjugate and correctly produces no usable lower bound. The code includes every cell with positive exposure, including cells whose multiplier is zero. This is essential: deleting their terms changes the fixed joint predictive numerator.

An independent high-precision evaluation checked all terms, including zero counts, zero multipliers, and $a=0$. In the audit example, observed zero-weight cells contribute approximately $-3.48549$ to the bound; the implementation retains that contribution. A deliberately invalid negative-domain case returns no bound.

## Decision and statistical interpretation

The acceptance path uses the exact rational lower endpoint of the bound and the upper endpoint of the threshold enclosure. The comparison

$$\operatorname{LB}_{\mathrm{lo}}\ge[\log(1/\alpha)]_{\mathrm{hi}}$$

is conservative. Rounded display values and the floating candidate-search objective do not determine rejection. The `INCONCLUSIVE` status is correctly not a claim of model feasibility.

The $\alpha$ guarantee is conditional on the statistical premises: a fixed declared joint Gamma prior in fixed units, a valid Poisson likelihood/filtration under the acquisition policy, retention of all observed cells in the same evidence process, and true external gain bounds. If calibration bounds themselves fail with probability $\beta$, an unconditional error statement must account for that failure, for example by a joint-region argument or an $\alpha+\beta$ union bound. Arbitrary dependence with only marginal Poisson counts is not sufficient to multiply independent-cell likelihood ratios. Rechoosing the prior or hiding previously observed cells after seeing outcomes is outside this operator's guarantee.

These are workflow requirements, not discovered code defects in the audited implementation. Finite repeated simulations cannot prove its anytime error control or uniform power; the statistical theorem and the exact pointwise certificate provide those respective foundations and limits.

## Primary source checked for the factorial inequality

Herbert Robbins, “A Remark on Stirling's Formula,” *The American Mathematical Monthly* 62(1), 26–29 (1955), DOI [10.2307/2308012](https://doi.org/10.2307/2308012). The original article's displayed equations (1)–(2) give precisely the positive-integer remainder bounds used above. [Accessible full-text copy](https://heuklyd.github.io/papers/pdf/Robbins-1955.pdf). The code's choice of switching at 256 is an implementation decision, not an extra premise of Robbins' theorem.
