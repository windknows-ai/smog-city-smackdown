# Gojo isolated review (Wave 10)

Base `95e79fdfc0971e6fd39df26c4f8e94903d90de90`; candidate only.
The five named techniques, opening geometry, scopes, costs, damage, and
standard protections retain their current behavior. The only mechanical fix
is the dedicated post-burst movement control of I.

| Slot | Native and linked proof |
| --- | --- |
| Q | Painted Blue, actual pull within its center and no pull at the damage-only edge; mirror, block and miss checked; Solo 13.86 rank I. |
| E | Painted Red and actual knockback, both facings, depth miss; Solo 19.8 rank I. |
| R | Caster-only Infinity, meaningful without allies. 55% mitigation for 132f, e.g. 20→9 incoming Solo; refraction rendered; not absorption/throw immunity. Both clients saw the hit and refraction. |
| F | 50 cost, 49 rejected. PvP local presentation 49 visual frames, combat at +39; held only by its existing scope. Normal dash while inside does not shield (native 13.3056), real lane exit and separate invulnerability avoid the hit, guard reduces it. Solo rank I fixed target 39.6 with no PvP freeze. |
| I | Distinct 97-frame PvP cinematic, opening ellipse and one actual domain burst unchanged. Fixed grounded example PvP +44/20.95632, Solo +77/62.37; existing damage caps and boss rules untouched. Ordinary post-impact root lasts 90f, and its target-specific painted cue survives wire encode/decode. |

## I control defect and fix

Before, an ordinary fighter was rooted 20 frames; regular Solo 36. Normal
dash inside the accepted opening still received damage but zero root, because
the shared root helper independently rejected dash state. Fixed only Gojo's
domain: snapshot targets reaching original area contact, apply the preexisting
native damage first, and root successfully damaged eligible targets without
double-applying dash immunity. The root timer starts on the existing damage
tick. Pinned victims can first start moving at contact +90 in duel, mirrored,
dash, edge and normal Solo probes, measured through native simulation, not
inferred solely from a timer. No stacking rule changed. Uncaptured late
entrants and targets protected by separate invulnerability receive neither
damage nor a root. Boss 18f and miniboss 36f root are unchanged. Existing boss
hit reaction is separate. This does not add PvE cinematic global time-stop.

#17: all five exercised without an ally; Six Eyes grants its original 10 EN
once within the 6-second refractory period after real Blue and Red hits inside
4 seconds; expired window does not refund. Q pull/E displacement are not
timed root controls.

## Visuals

Grounded light and heavy have respective authored wind-up and contact
frames, keeping the approved robe, white hair, blindfold and matched foot
pivots. Air routes untouched. F's existing painted head, local cut-in and
functional ground guide stay in place; an authored transparent energy trail
now fills the same true lane instead of the wide hand-coded gradient
polygon and loose centerline. It draws across the actual spawned width in
both facings. I uses its existing painted world/domain assets, adding a
small eclipse image attached only to the genuinely rooted target for the
actual status duration. The new assets are role-loaded. Distinct combat
sound/guard/shield reactions verified in the media folder.

## Evidence

`wave10-gojo-17` local QA artifacts: `performance-final.log` (57
candidate/base controlled audiovisual and gameplay cases; only dedicated I
timer intentionally changed), `control-{baseline,candidate}.log`
(9 real action/restoration and resistance cases), `opening-candidate.log`
(8 I lock boundaries), `f-rules.log` (12 F branches), `basic.log`,
`audiovisual.log` (12 WebAudio outputs, 8 actual mirrored contacts),
`cinematic.log` (normal and reduced motion), `linked.log` (physical guest
Q/E/R/F/I on two independent loopback contexts, matching HP and F/I clocks,
same I aftermath target), `basic/`, `visual/`, `art/`.
Tools use localhost :54975, reference :54976 and relay :53767. Not hosted
or deployed. Human/physical-mobile/WAN/final subjective art verification
not claimed.
