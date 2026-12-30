export interface SampleLecture {
  id: string;
  title: string;
  subject: string;
  notes: string;
}

export const SAMPLE_LECTURES: SampleLecture[] = [
  {
    id: 'bio-cellular-respiration',
    title: 'Cellular Respiration & ATP Production',
    subject: 'Biology 101',
    notes: `Lecture 09: Cellular Respiration & Energy Metabolism
Course: Biology 101 — Foundations of Cell Biology
Instructor Notes (Raw Draft)

1. Why cells need controlled energy release
- Cells cannot burn glucose in a single explosive reaction — too much energy would be lost as heat and would denature proteins.
- Instead, cellular respiration breaks down glucose (C6H12O6) in a series of enzyme-catalyzed redox reactions, capturing released energy primarily in adenosine triphosphate (ATP).
- Overall balanced equation: C6H12O6 + 6 O2 -> 6 CO2 + 6 H2O + energy (~30-32 ATP per glucose molecule in eukaryotic cells, plus heat).
- Redox chemistry reminder: Oxidation is loss of electrons (OIL); reduction is gain of electrons (RIG). Glucose is oxidized to CO2 while oxygen is reduced to H2O.
- Electron carriers act as temporary "taxis": NAD+ is reduced to NADH, and FAD is reduced to FADH2. These shuttles carry high-energy electrons to the inner mitochondrial membrane.

2. Stage 1 — Glycolysis (occurs in the cytosol)
- Anaerobic: does not require oxygen. Happens in virtually all living organisms, pointing to ancient evolutionary origins.
- Energy investment phase: consumes 2 ATP to phosphorylate glucose into fructose-1,6-bisphosphate, which splits into two 3-carbon molecules (G3P).
- Energy payoff phase: converts the two G3P molecules into 2 pyruvate molecules, generating 4 ATP (via substrate-level phosphorylation) and 2 NADH.
- Net yield per glucose: 2 pyruvate, 2 net ATP, and 2 NADH.
- Key regulatory enzyme: Phosphofructokinase (PFK). High ATP or citrate inhibits PFK (slows glycolysis); high AMP activates PFK (speeds it up when energy is scarce).

3. Pyruvate Oxidation (the Link Reaction — mitochondrial matrix)
- In the presence of oxygen, pyruvate enters the mitochondrial matrix via active transport.
- The pyruvate dehydrogenase complex removes one carboxyl group (released as CO2), oxidizes the remaining 2-carbon fragment (reducing NAD+ to NADH), and attaches coenzyme A to form acetyl-CoA.
- Net yield per glucose (since 2 pyruvate enter): 2 acetyl-CoA, 2 CO2, and 2 NADH.

4. Stage 2 — The Citric Acid Cycle / Krebs Cycle (mitochondrial matrix)
- Begins when 2-carbon acetyl-CoA combines with 4-carbon oxaloacetate to produce 6-carbon citrate.
- Through 8 enzyme-catalyzed steps, citrate is sequentially oxidized back to oxaloacetate, completing the cycle.
- Two carbons exit as CO2 per turn (so 4 CO2 per glucose).
- Net yield per glucose (2 turns of the cycle): 2 ATP (via GTP/substrate-level phosphorylation), 6 NADH, 2 FADH2, and 4 CO2.
- Important note: Although the cycle itself does not directly consume O2, it stops if oxygen is absent because NAD+ and FAD cannot be regenerated.

5. Stage 3 — Oxidative Phosphorylation (inner mitochondrial membrane / cristae)
- Composed of two coupled processes: the electron transport chain (ETC) and chemiosmosis.
- Electron Transport Chain (Complexes I-IV):
  * NADH donates electrons at Complex I; FADH2 donates electrons at Complex II (bypassing Complex I, which is why FADH2 pumps fewer protons and yields less ATP than NADH).
  * Electrons pass down a sequence of increasingly electronegative carriers (ubiquinone/CoQ, Complex III, cytochrome c, Complex IV).
  * Oxygen serves as the terminal electron acceptor at Complex IV, combining with electrons and H+ ions to form H2O.
- Proton Motive Force (Chemiosmosis):
  * As electrons move along Complexes I, III, and IV, released energy pumps H+ protons from the mitochondrial matrix into the intermembrane space, creating an electrochemical gradient (proton motive force).
  * Protons can only flow back down their gradient through ATP synthase, a molecular rotary turbine embedded in the inner membrane.
  * This flow drives the phosphorylation of ADP + Pi -> ATP (~26-28 ATP per glucose).
- Uncoupling & thermogenesis: Brown adipose tissue expresses uncoupling protein 1 (UCP1 / thermogenin), which allows protons to leak back into the matrix without passing through ATP synthase. Energy from the gradient dissipates as heat rather than ATP — critical for infants and hibernating mammals.

6. Anaerobic Alternatives — Fermentation
- When O2 is unavailable, cells regenerate NAD+ from NADH so glycolysis can keep producing 2 net ATP per glucose.
- Lactic acid fermentation (mammalian muscle cells under intense sprint load, certain bacteria): pyruvate accepts electrons directly from NADH to form lactate + NAD+.
- Alcoholic fermentation (yeast): pyruvate loses CO2 to become acetaldehyde, which is then reduced by NADH to ethanol + NAD+.
- Exam reminder: Fermentation produces NO additional ATP beyond the 2 net ATP from glycolysis.`,
  },
  {
    id: 'econ-monetary-policy',
    title: 'Monetary Policy, Central Banking & Inflation',
    subject: 'Macroeconomics 202',
    notes: `Lecture 14: Central Banking, Monetary Policy & Inflation Dynamics
Course: Macroeconomics 202 — Aggregate Fluctuations

Core Mandate & Objectives
- Most modern central banks (e.g., Federal Reserve, ECB) operate with an explicit price stability mandate — typically targeting ~2% annual inflation.
- The Federal Reserve follows a Dual Mandate: maximum sustainable employment and stable prices.
- Why 2% and not 0%? A small positive inflation buffer reduces the risk of falling into deflation (where households delay spending expecting lower prices, worsening recessions) and gives central banks more room to cut nominal interest rates before hitting the zero lower bound (ZLB).

Tools of Monetary Policy
1. Open Market Operations (OMO): Buying or selling government securities (Treasury bills/bonds) to adjust reserve supply in the banking system. Buying bonds injects reserves and lowers short-term interest rates; selling bonds drains reserves and raises rates.
2. Discount Rate: The interest rate the central bank charges commercial banks for short-term emergency loans at the discount window.
3. Reserve Requirements: The fraction of customer deposits banks are legally required to hold in reserve rather than lend out. Lowering the requirement expands the money multiplier; in practice, modern central banks in ample-reserves regimes rely more heavily on interest paid on reserve balances (IORB).
4. Forward Guidance & Quantitative Easing (QE): When short-term policy rates hit near zero, central banks use communication about future rate paths (forward guidance) and large-scale purchases of longer-term bonds or mortgage-backed securities (QE) to compress long-term yields and stimulate investment.

The Monetary Transmission Mechanism
- Lower policy rate -> lower real interest rates (assuming sticky prices/inflation expectations in the short run).
- Lower real rates reduce borrowing costs for business investment (I) and durable household spending (C, e.g., housing, autos).
- Lower domestic rates relative to foreign rates can trigger capital outflows and currency depreciation, boosting net exports (NX).
- Higher aggregate demand (AD = C + I + G + NX) shifts AD right, raising real GDP and closing a recessionary gap in the short run, while creating upward pressure on the price level.

Inflation Dynamics & The Phillips Curve
- Demand-pull inflation: Aggregate demand outpaces the economy's productive capacity (potential GDP).
- Cost-push inflation (supply shocks): Rising input costs (e.g., energy prices, supply chain bottlenecks) shift short-run aggregate supply (SRAS) left, causing both higher inflation and lower output ("stagflation").
- Expectations-augmented Phillips Curve: Inflation = Expected Inflation - beta * (Unemployment - Natural Rate) + Supply Shock.
- Anchored inflation expectations are critical: if businesses and workers believe the central bank will keep inflation near 2%, temporary supply shocks are less likely to trigger a wage-price spiral.

The Taylor Rule & Time Lags
- Taylor Rule provides a benchmark formula relating the target federal funds rate to the inflation gap (actual minus target inflation) and the output gap (actual minus potential GDP).
- Taylor Principle: To stabilize inflation, the central bank should raise the nominal interest rate by MORE than one-for-one when inflation rises (raising the real interest rate).
- Policy lags: Monetary policy operates with "long and variable lags" (typically 6-18 months to fully affect output and inflation), making aggressive over-tightening a major risk.`,
  },
];
