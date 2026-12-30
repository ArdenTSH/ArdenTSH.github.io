<!--
  Interpretability & AI safety, the write-up for /research/ai. The page TITLE and
  the one-line lead live in src/config/site.ts (the "ai" entry: label + blurb);
  everything below is the body. The paper at the top is `papers.satellites`, also
  in site.ts. The page has two threads, governance and interpretability: the text
  before the first heading opens both, then each has its sections. All of them are
  about what is done; only the last is explicitly future. Keep that split.

  What the "Governance" section says about satellites comes from arXiv:2612.45622
  (abstract, 5.2, 8.1, Author Contributions), and about Eden from its paper.
-->

If AI speeds up scientific research as much as it may, two things have to keep pace: our understanding of the systems doing the work, and the institutions that decide how they are used and who benefits. I work on both, through interpretability and through governance.

I want to work on the governance of machine-enabled scientific research. Laboratories are handing more of their reasoning, and some of their decisions, to AI. Verification, openness and oversight then have to be part of how scientific research is done, and the gains have to reach more than a few countries and companies. That takes international collaboration, and institutions that people can rely on. Alongside technical research, I hope to contribute to them.

## Governance

### AI in satellite systems

The paper above came out of a SPAR project on catastrophic risks of AI in space. It models a satellite constellation like Starlink from public documents, and asks what changes when AI joins the ground operations that run it.

AI does not create new kinds of unsafe command to the satellites. It adds new ways for the existing ones to come about. Control can be lost even when a human approves every command, if the operators see the constellation only through the AI. An operator can also be licensed without showing that these risks are controlled, because the strictest software assurance in the United States covers launch and re-entry, not operations in orbit. Countries that depend on these systems can gain some leverage over them, but no control.

I was a scientific advisor on the project and co-drafted the paper's background appendix, on satellites, the hardware AI runs on in orbit, and the radiation it has to survive.

### Oversight that scales

Nobody can check by hand everything an autonomous laboratory produces, so checking a result has to cost less than producing it. That is the idea behind [Eden](/eden/), the verification layer I am building. A model proposes the checks, and nothing it proposes counts until a small program that shares no code with it has re-established the result.

For a refutation to count, 697 lines of code have to be trusted. That number grows with the kinds of evidence, not with the number of claims.

## Interpretability as effective theory

In physics you rarely track every degree of freedom. You find the handful of collective variables that govern how a system behaves, the move the renormalisation group makes precise. Mechanistic interpretability is the same idea aimed at a trained network: recover the small set of internal mechanisms that explain what a model does, instead of treating it as a black box.

The other half of that instinct I already practise: build the constraint in by construction. An equivariant network carries its symmetries in its architecture, so it cannot learn to violate them, and a model whose structure you imposed is a model you can reason about. Encode the constraint, then read out the effective description. That is the lens I bring from physics to safety.

## What I build

I take these systems apart from the inside. I have trained and quantised convolutional networks for a published physics experiment, built and quantised graph networks (GATs and GCNs) and am architecting equivariant GNNs from the ground up for edge hardware, fine-tuned language models, and designed scheduling for neural-accelerator inference. That footing lets me treat alignment, interpretability and scale as engineering problems with real internals.

The interpretability work itself has artefacts behind it. Within KCL's neutrino group I am building the mechanistic-interpretability tooling for the set-transformer and graph-attention models we use for event reconstruction, physics models we are free to open up. At Apart's Secret Loyalties hackathon (July 2026) I built an interpretability suite (logit lens, j-lens, causal attention ablations) to search for hidden loyalties in fine-tuned language models.

## Writing and engagement

I have been arguing about this in public for a while. As a staff writer for the King's International Security Journal I have written on misalignment, the collapse of information scarcity, AI's authoritarian pull, and the macroeconomic strain ahead. While at HKUST I sought out and interviewed published safety researchers directly: I wanted the field's own account of itself.

In July 2026 I completed BlueDot Impact's **Technical AI Safety** course (alignment and RLHF, mechanistic interpretability, evaluations and red-teaming, AI control, scalable oversight, with a capstone project) alongside its **Frontier AI Governance** course (compute governance, safety standards, liability, international coordination). Technical and policy tracks together, because the problems do not respect that boundary.

In December 2026 I took part in WHISKERS, Cambridge Alignment Theory's two-week intensive in theoretical AI safety, and I am invited to lecture in its Lent 2027 series. From September to December 2026 I was one of two scientific advisors on a SPAR project on catastrophic risks of AI in space, where I co-authored the paper at the top of this page and advised the cyber and hardware-verification streams.

<!-- Once the writing `ai-safety` tag is wired up, selected essays will list here automatically. -->

## Where I'm heading

What's above is groundwork. The technical research I want to do is interpretability: pulling human-legible structure out of trained models the way physics pulls effective theories out of complicated ones. The first steps are underway, on real physics models and in the hackathon suite, with structured safety training behind them. I want to do this work on models of physical systems, where the physics gives a known answer against which to check what a model has learnt.
