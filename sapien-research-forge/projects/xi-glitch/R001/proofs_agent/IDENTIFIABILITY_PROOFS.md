# Ξ-GLITCH R001 — Missing diagonals, exact ambiguity, and reconstruction

Date: 2026-12-07. Status labels below concern mathematics within the specified model, not the physical existence of a hidden information substrate.

## Scope and notation

Normalize coordinates as $x_i=z_i/\ell$. Assume strictly positive channel intensities and unrestricted positive separable gains:

$$C_{ij}=a_i b_j e^{-\|x_i-x_j\|^2/2},\qquad L_{ij}=\log C_{ij}.$$

Write $\alpha_i=\log a_i$, $\beta_i=\log b_i$, $h_i=\alpha_i+\beta_i=L_{ii}$ and $D_{ij}=\|x_i-x_j\|^2$. In this note **$D$ denotes squared distance**. Let $J=I-\mathbf1\mathbf1^T/n$ and $K=JXX^TJ$.

The absence of a measured diagonal means that $h_i$ is genuinely unspecified. This differs from a row-stochastic channel whose complete offdiagonal entries determine its diagonal through normalization. Bounds on gains, a known dimension bound, calibrated diagonals, independently known distances, or a specified probability normalization can remove ambiguities proved under the unrestricted model.

All uniqueness statements identify the normalized labeled distance matrix, hence coordinates only up to Euclidean isometry. They do not identify $\ell$, physical location, causal mechanism, identity, or subjective continuity.

## T1. Exact missing-diagonal gauge — THEOREM

Suppose two complete Gaussian channel models agree on every offdiagonal entry, and let $u_i=L'_{ii}-L_{ii}$. Then their squared distances and centered Gram matrices obey

$$D'_{ij}-D_{ij}=u_i+u_j\quad(i\ne j),$$
$$K'-K=J\operatorname{diag}(u)J.$$

Conversely, if a vector $u\in\mathbb R^n$ makes $K'=K+J\operatorname{diag}(u)J$ positive semidefinite, it defines another Euclidean model with the same offdiagonal channel measurements, by taking a factorization $K'=X'X'^T$ and

$$\alpha'_i=\alpha_i+u_i/2,\qquad \beta'_i=\beta_i+u_i/2.$$

**Proof.** The reciprocal identity gives $D_{ij}=h_i+h_j-L_{ij}-L_{ji}$, and therefore the distance difference is $u_i+u_j$ off the diagonal. With zero diagonal, the full difference is $u\mathbf1^T+\mathbf1u^T-2\operatorname{diag}(u)$. Double centering produces $K'-K=J\operatorname{diag}(u)J$. Conversely the squared distance map of $J\operatorname{diag}(u)J$ is $u_i+u_j$ for distinct vertices. The two log-gain increments cancel exactly half that distance increment. □

Thus the feasible geometry set is a diagonal PSD completion family, not one geometry:

$$\mathcal K=\{K+J\operatorname{diag}(u)J:\ K+J\operatorname{diag}(u)J\succeq0\}.$$

A dimension upper bound $d$ restricts it by $\operatorname{rank}K'\le d$. This is a nonconvex constraint and does not, by itself, guarantee uniqueness.

### Universal constructive ambiguity

Every $u_i\ge0$ is feasible. Append independent orthogonal components:

$$x'_i=(x_i,\sqrt{u_i}e_i).$$

For $i\ne j$, the squared distance increases by $u_i+u_j$. The gains above preserve the observed channel exactly. For uniform $u_i=t>0$, $K'=K+tJ$, so every eigenvalue on $\mathbf1^\perp$ increases by $t$. Even a zero-dimensional configuration can acquire an $(n-1)$-dimensional simplex component without changing any offdiagonal measurement.

If a subset of diagonals is measured, set $u_i=0$ on that subset. A single remaining unmeasured diagonal permits a nonzero orthogonal component at that vertex. Consequently, **without any dimension upper bound, fewer than all $n$ diagonal calibrations cannot guarantee geometry identification for every model.** This is a worst-case guarantee, not a lower bound under additional constraints.

## T2. Universal offdiagonal saturation — THEOREM

Let $n\ge2$ and let $C_{ij}>0$ be specified for every $i\ne j$. The data admit a Gaussian separable-gain realization in some Euclidean dimension if and only if the log-skew is a vertex potential:

$$L_{ij}-L_{ji}=\delta_i-\delta_j.$$

Equivalently, every directed triangle has zero log-skew circulation:

$$(L_{ij}-L_{ji})+(L_{jk}-L_{kj})+(L_{ki}-L_{ik})=0.$$

If this condition holds, a realization exists in dimension at most $n-2$. Repeated or coincident points are allowed, as in the canon.

**Necessity.** Subtracting opposite directions in the model cancels the symmetric distance and gives $L_{ij}-L_{ji}=(\alpha_i-\beta_i)-(\alpha_j-\beta_j)$.

**Construction and sufficiency.** Form a symmetric hollow matrix $S$ with $S_{ij}=(L_{ij}+L_{ji})/2$ for $i\ne j$. Let $U$ be any orthonormal basis matrix for $\mathbf1^\perp$ and set

$$\mu=\lambda_{\min}(U^TJSJU),\qquad t=-\mu.$$

Then $K=JSJ+tJ$ is PSD, annihilates $\mathbf1$, and has another zero eigenvalue because the restricted spectrum was shifted so its smallest eigenvalue is zero. Thus $\operatorname{rank}K\le n-2$.

Define a hollow symmetric matrix by

$$D_{ij}=2(t-S_{ij})\quad(i\ne j),\qquad D_{ii}=0.$$

It satisfies $-JDJ/2=K\succeq0$, so it is a squared Euclidean distance matrix. The squared distance map and double-centering map are inverse on hollow symmetric distance matrices; hence any Gram factor of $K$ realizes precisely $D$. Choose

$$\alpha_i=(t+\delta_i)/2,\qquad \beta_i=(t-\delta_i)/2.$$

For every offdiagonal entry,

$$\alpha_i+\beta_j-D_{ij}/2
=t+(\delta_i-\delta_j)/2-(t-S_{ij})=L_{ij}.$$

This proves the result. □

**Important implementation detail.** The minimum eigenvalue must be taken on $\mathbf1^\perp$, not from the full matrix including its mandatory zero eigenvalue. Otherwise the rank reduction is wrong when all restricted eigenvalues are positive.

**Consequence for the project.** With completely missing diagonals, no dimension bound, and unrestricted positive gains, *every symmetric offdiagonal data matrix can be geometrized*. The geometric fit therefore has no symmetric-data falsification power. Directional cycle consistency remains testable. For $n=3$, every cycle-consistent set can even be represented on a line. This prevents an excellent geometric fit from being interpreted as independent evidence of a hidden physical geometry.

**Prior-art status.** The underlying additive-constant Euclidean embedding and the $n-2$ dimension bound are classical, associated with Guttman and Lingoes. This note derives their implication for gain-confounded channels. It does not claim global novelty. Primary reference: James C. Lingoes, “Some Boundary Conditions for a Monotone Analysis of Symmetric Matrices,” *Psychometrika* 36 (1971), 195–203, DOI [10.1007/BF02291398](https://doi.org/10.1007/BF02291398). The publisher abstract confirms the arbitrary-symmetric-matrix $n-2$ statement. [Publisher page](https://www.cambridge.org/core/journals/psychometrika/article/abs/some-boundary-conditions-for-a-monotone-analysis-of-symmetric-matrices/D6DB43E3ED36E53F940B32C745AF4623). A 2025 webpage posting date is not the original publication date.

## T3. Fixed one-dimensional nonidentification — THEOREM and exact witness

A known one-dimensional geometry is still not necessarily identifiable from four complete offdiagonal channel pairs.

Let the first labeled configuration be $(0,1,2,3)$. For any $s>0$, let

$$v(s)=\frac{s-s^{-1}+\sqrt{(s-s^{-1})^2+16}}{2},\qquad
w(s)=v(s)+s^{-1},$$

and take the second configuration $(0,s,v(s),w(s))$. Its disjoint-chord products satisfy

$$s(w-v)=1,\qquad v(w-s)=4,$$

matching the first configuration. These two conditions are the independent four-point contrasts for four labeled points. Equivalently, the squared-distance differences have the form $u_i+u_j$ off the diagonal. Gains can absorb those shifts by T1.

An exact algebraic instance is

$$y=\left(0,2,\frac{3+\sqrt{73}}4,\frac{5+\sqrt{73}}4\right),$$

with

$$u=\left(\frac{\sqrt{73}-1}{2},\frac{7-\sqrt{73}}{2},
\frac{13-\sqrt{73}}8,\frac{\sqrt{73}-19}{8}\right).$$

Direct exact substitution gives $D'_{ij}-D_{ij}=u_i+u_j$ for all $i\ne j$. The first labeled pair has squared distance $1$ in the original and $4$ in the alternative, so the configurations are not congruent. `exact_proofs.py` checks every equality with SymPy algebraic arithmetic; no floating tolerance is used here.

This witness rejects the claim that knowing the dimension automatically solves unknown gain/diagonal confounding. It does not imply generic nonidentification at arbitrary sample size.

## T4. Reconstruction from three disjoint simplexes — THEOREM

Assume the true and admissible alternative geometries have dimension at most $d\ge1$. Suppose there are **three disjoint sets of $d+1$ vertices**, $A=(a_0,\dots,a_d)$, $B=(b_0,\dots,b_d)$, and $F=(f_0,\dots,f_d)$, each affinely spanning dimension $d$. Assume all offdiagonal directed entries used below are observed. Complete offdiagonal observation is sufficient. Then the full normalized labeled geometry is uniquely determined without any diagonal observations.

This gives the sufficient sample condition $n\ge3(d+1)$ plus the explicit nondegeneracy conditions. It is not asserted to be a minimal threshold.

For four distinct vertices define

$$Q(i,i_0;j,j_0)=L_{ij}-L_{ij_0}-L_{i_0j}+L_{i_0j_0}.$$

Expansion of squared distances cancels every gain and norm term, yielding

$$Q(i,i_0;j,j_0)=(x_i-x_{i_0})^T(x_j-x_{j_0}).$$

Let $A_\Delta,B_\Delta,F_\Delta$ be the invertible $d\times d$ matrices whose rows are the simplex difference vectors. The observable cross matrices are

$$H_{AB}=A_\Delta B_\Delta^T,\quad
H_{FB}=F_\Delta B_\Delta^T,\quad
H_{FA}=F_\Delta A_\Delta^T.$$

Therefore

$$\boxed{G_A=H_{AB}H_{FB}^{-1}H_{FA}=A_\Delta A_\Delta^T.}$$

This determines the first simplex up to one orthogonal transformation. Factor $G_A=A_\Delta A_\Delta^T$ and set $x_{a_0}=0$. Recover the other chord matrices as $B_\Delta=H_{AB}^TA_\Delta^{-T}$ and $F_\Delta=H_{FA}A_\Delta^{-T}$.

It remains to recover the offsets of the simplex origins; cross-Gram matrices alone do not do this. For each vertex $v$ outside $A$, define

$$r_v=[Q(a_p,a_0;v,b_0)]_{p=1}^d=A_\Delta(x_v-x_{b_0}).$$

Thus $A_\Delta^{-1}r_v$ gives every such vertex relative to $b_0$. Define

$$q=[Q(b_p,b_0;a_0,f_0)]_{p=1}^d
=B_\Delta(x_{a_0}-x_{f_0})=-B_\Delta x_{f_0}.$$

Hence $x_{f_0}=-B_\Delta^{-1}q$, and then

$$x_{b_0}=x_{f_0}-A_\Delta^{-1}r_{f_0}.$$

All vertices outside $A$ follow; vertices in $A$ were already obtained. Every term uses distinct endpoint sets and therefore no diagonal measurement. Any alternative dimension-$\le d$ realization has the same observable full-rank cross matrices, so the same construction applies and gives the same distance matrix. □

**Sufficient sparse directed support.** Let $k=d+1$. It suffices to observe the directed entries on $A\times(V\setminus A)$, $F\times B$, $F\times A$, and $B\times\{a_0,f_0\}$. Their total is $kn+k^2+2k=O(nd+d^2)$. Use $H_{BA}=H_{AB}^T$ rather than separately measuring all of $B\times A$. These sets are disjoint, contain no diagonal, and provide every displayed contrast. Extra edges can be reserved for validation. This is sufficient support, not a minimal one.

The implementation uses dual coordinates and the inverse metric $G_A^{-1}$, avoiding arbitrary matrix square roots and permitting exact rational computation. In an exact $d=2,n=10$ example, every entry outside this sufficient sparse support, including all diagonals, was replaced with an independent symbolic variable; the output contains none of those variables and exactly equals all ground-truth distances.

**Limitations.** An assumed dimension upper bound is essential: T1 always supplies higher-dimensional alternatives. Ill-conditioned simplexes amplify measurement noise; exact invertibility is not a statistical stability guarantee. A future robust operator must report singular values and propagated uncertainty, not silently invert nearly singular matrices. The matrix-inverse identity is elementary; no claim of prior-art novelty is made for this construction.

## T5. Sparse recovery from calibrated anchor diagonals — THEOREM

Assume an admissible dimension bound $d\ge1$. Suppose $d+1$ anchors form an affinely independent simplex, their diagonal log-channels $h_j=L_{jj}$ are measured, and reciprocal channels are observed (i) between all anchors and (ii) between every other vertex and each anchor. Then all normalized positions and all missing diagonal log-channels are uniquely recoverable. No measurements between two non-anchor vertices are needed for this reconstruction.

For anchor vertices, use the canonical reciprocal identity to recover squared distances and a frame with anchor $a_0$ at the origin. Let $A_\Delta$ contain the other $d$ anchor coordinates as rows. For any non-anchor vertex $i$, define

$$q_{ij}=-L_{ij}-L_{ji}+h_j=D_{ij}-h_i.$$

Taking differences across anchors removes the unknown diagonal $h_i$:

$$q_{ia_p}-q_{ia_0}=\|x_{a_p}\|^2-2x_{a_p}^Tx_i.$$

Thus

$$\boxed{A_\Delta x_i=\frac12[\|x_{a_p}\|^2-q_{ia_p}+q_{ia_0}]_{p=1}^d,}$$

and then

$$\boxed{h_i=\|x_i\|^2-q_{ia_0}.}$$

Invertibility of the anchor matrix proves uniqueness. □

The geometry can be computed in $O(d^3+nd^2)$ arithmetic after the observed log entries are available, without constructing an $n\times n$ matrix. Forming all pairwise output distances separately costs $O(n^2d)$. There are $(d+1)n-d(d+1)/2$ undirected anchor/diagonal observation locations, counting the $d+1$ diagonals; each offdiagonal location requires both directions. This is linear in $n$ for fixed $d$.

Every omitted non-anchor reciprocal pair becomes a held-out quantitative prediction:

$$L_{ij}+L_{ji}=h_i+h_j-\|x_i-x_j\|^2.$$

The separate directions can also be predicted after estimating the vertex log-skew potentials from observed directions, under the same model.

This is a concrete measurement-design improvement: a low-dimensional and independently calibrated anchor set can replace all-diagonal, all-pairs acquisition. It does not supply physical access to such anchor channels in human observations.

## T6. What anchors identify without an ambient dimension bound — THEOREM

Keep the calibrated $d+1$ anchor simplex and its reciprocal spokes from T5, but allow an arbitrary higher ambient dimension. The same linear operator uniquely recovers each point's orthogonal projection $p_i$ onto the anchor affine span. Write

$$x_i=p_i+r_i,\qquad r_i\perp\operatorname{span}\{x_{a_p}-x_{a_0}\}_{p=1}^d.$$

All anchor residuals vanish. The squared-distance differences depend only on $p_i$, so the T5 linear equation remains valid for that projection. Define

$$h_{i,\min}=\|p_i\|^2-q_{ia_0}.$$

Then

$$\boxed{h_i=h_{i,\min}+\|r_i\|^2\ge h_{i,\min}.}$$

For any observed nonanchor pair, let $S_{ij}=(L_{ij}+L_{ji})/2$. The residual

$$\boxed{R_{ij}=S_{ij}-\frac{h_{i,\min}+h_{j,\min}-\|p_i-p_j\|^2}{2}=r_i^T r_j.}$$

**Proof.** Substitute $\|x_i-x_j\|^2=\|p_i-p_j\|^2+\|r_i-r_j\|^2$ and $h_i=h_{i,\min}+\|r_i\|^2$ in the symmetric log-channel identity. The residual squared norms cancel and leave the inner product. □

Thus the remaining unobservable directions reduce exactly to an ordinary Gram completion problem with unknown diagonal norms. This is a precise partial identification statement: the anchor-span projection is identified, while the ambient extension is not. If an independent bound $h_i\le H_i$ is justified, then $\|r_i\|^2\le H_i-h_{i,\min}$; a negative upper bound rejects those assumptions. Under an ambient-dimension bound equal to the anchor span, every $r_i=0$, recovering T5. No gain bound is assumed by default.

The executable exact check adds two hidden orthogonal coordinates to the two-dimensional anchor example. The same operator recovers the original two-dimensional projection exactly, and its channel residuals equal the exact Gram matrix of the two extra coordinates.

## T7. Finite gain bounds give a complete feasibility certificate — THEOREM

Assume all offdiagonal positive channel entries are observed. For every missing diagonal there is an independently justified, finite real upper bound

$$h_i=\log(a_i b_i)\le H_i.$$

For measured diagonals set $H_i$ equal to their exact measured value. Let $L^{\max}$ agree with the observed offdiagonal log entries and have diagonal $H$. Allow arbitrary Euclidean dimension and unrestricted individual positive gains subject only to these product bounds. Then an exact Gaussian separable-gain realization satisfying the observations and bounds exists **if and only if**

$$\boxed{K^{\max}=JL^{\max}J\ \text{is symmetric positive semidefinite}.}$$

**Proof of necessity.** A feasible realization has full log matrix $L$ with diagonal $h$ and $JLJ=JXX^TJ$. Because $H-h$ is componentwise nonnegative and zero on the measured diagonals,

$$K^{\max}=JXX^TJ+J\operatorname{diag}(H-h)J\succeq0.$$

Both terms are symmetric Gram matrices.

**Proof of sufficiency.** Select the maximal allowed diagonal $h=H$. A full log matrix admits the required model exactly when its doubly centered matrix is symmetric PSD. Here is a self-contained verification. Symmetry of $JL^{\max}J$ implies that $A=L^{\max}-(L^{\max})^T$ satisfies $JAJ=0$. Since $A$ is skew-symmetric, setting $\delta=A\mathbf1/n$ gives $A=\delta\mathbf1^T-\mathbf1\delta^T$. Define the hollow symmetric matrix

$$D_{ij}=H_i+H_j-L^{\max}_{ij}-L^{\max}_{ji}.$$

It satisfies $-JDJ/2=K^{\max}\succeq0$, and hence is a squared Euclidean distance matrix. Choose any Gram realization and gains

$$\alpha_i=(H_i+\delta_i)/2,\qquad \beta_i=(H_i-\delta_i)/2.$$

Then $\alpha_i+\beta_j-D_{ij}/2=L^{\max}_{ij}$ entrywise, including the diagonal. Thus the realization obeys all exact measurements and attains, hence respects, each upper bound. □

This gives a single PSD feasibility check instead of searching all unknown diagonal values. It works because adding nonnegative diagonal amounts can be represented by extra orthogonal point components. If an ambient dimension limit is imposed, maximal completion can increase rank and the equivalence is no longer valid with that rank limit. Separate bounds on $a_i$ and $b_i$ also introduce additional constraints not captured by their product bound.

### Equivalent residual certificate with calibrated anchors

Under T6, suppose the anchor geometry, its spoke measurements, and the directed log-skew consistency conditions are satisfied. Put

$$\tau_i=H_i-h_{i,\min}$$

for each nonanchor. Fill the residual Gram matrix with its observed offdiagonal entries from T6 and diagonal $\tau_i$. Call this matrix $R^{\max}$. Feasibility is equivalent to

$$R^{\max}\succeq0.$$

Necessity follows by adding $\operatorname{diag}(H-h)$ to the actual residual Gram matrix. Sufficiency factors $R^{\max}$ to create the missing orthogonal components while choosing $h=H$. The required dimension for this particular construction is the anchor span dimension plus $\operatorname{rank}(R^{\max})$; this need not be the smallest feasible dimension.

The pairwise bounds $\tau_i\ge0$ and $|R_{ij}|\le\sqrt{\tau_i\tau_j}$ are necessary but not sufficient. Consider

$$R^{\max}=\begin{pmatrix}
1&-3/4&-3/4\\
-3/4&1&-3/4\\
-3/4&-3/4&1
\end{pmatrix}.$$

Every pair satisfies Cauchy–Schwarz, and each $2\times2$ principal block is positive definite. The full eigenvalues are $-1/2,7/4,7/4$, its determinant is $-49/32$, and the all-ones quadratic form equals $-3/2$. Therefore the joint geometry is impossible under these bounds. Reducing any diagonal only decreases that negative quadratic form.

An exact channel-level realization of this failed certificate uses two calibrated anchors at $0,1$ with measured $h=0$, three nonanchor projections at $0$, and unknown nonanchor diagonals bounded above by $1$. Set the log-channel between anchors to $-1/2$; from each nonanchor to the first anchor to $0$, to the second anchor to $-1/2$, and between distinct nonanchors to $-3/4$, symmetrically. The maximal full log matrix is

$$L^{\max}=\begin{pmatrix}
0&-1/2&0&0&0\\
-1/2&0&-1/2&-1/2&-1/2\\
0&-1/2&1&-3/4&-3/4\\
0&-1/2&-3/4&1&-3/4\\
0&-1/2&-3/4&-3/4&1
\end{pmatrix}.$$

All channel intensities $C_{ij}=\exp L_{ij}$ are positive and the log-skew is zero. The vector $v=(-3,0,1,1,1)^T$ has zero sum and satisfies

$$v^TJL^{\max}Jv=-3/2,$$

an exact impossibility witness. This counterexample and the monotone PSD identity are checked using exact SymPy arithmetic. The theorem uses standard PSD order and distance-geometry identities; no global novelty claim is made.

## Sparse reciprocal contrast count

For an undirected reciprocal support graph with $m$ edges and $n$ vertices, let $R$ be its unsigned edge-vertex incidence matrix ($R_{e,i}=1$ at each of the two endpoints). The symmetric log observations are a vector of squared-distance terms plus $R\eta$ for unknown vertex gains $\eta_i=h_i/2$.

The gain-free linear contrast space is $\ker R^T$. If the graph has $b$ bipartite connected components, including isolated vertices, then

$$\operatorname{rank}R=n-b,\qquad\dim\ker R^T=m-n+b.$$

**Proof.** $Rv=0$ imposes $v_i=-v_j$ along each edge. A connected bipartite component permits one alternating-sign degree of freedom. A connected component with an odd cycle forces its degree of freedom to zero. Summing components proves the formula. □

Trees and single odd cycles have no symmetric gain-free contrasts. A connected even cycle has one. This counts linear constraints; having some contrasts does not by itself prove geometric uniqueness. The directed row/column gain quotient is a different, larger operator and is handled by the main research implementation.

## Reproduction, evidence levels, and next target

Run `python exact_proofs.py`. Outputs are saved in `proof_verification.json`.

- THEOREM: T1–T7 and sparse incidence rank, with proofs above.
- VERIFIED: exact symbolic counterexample and reconstruction checks; deterministic floating saturation examples with seed 20261207.
- HYPOTHESIS: any physical hidden information substrate, access anomaly, developmental gate, or subjective continuity.
- No human observation dataset or empirical biological finding is included.

Next concrete target: derive and test finite-noise uncertainty bounds for T4/T5 that expose the smallest singular values of the anchor/cross matrices. Add dimension-misspecification alternatives rather than selecting the dimension solely by in-sample fit. Test all omitted edges with one prespecified joint statistic and the correct shared-anchor error covariance.
