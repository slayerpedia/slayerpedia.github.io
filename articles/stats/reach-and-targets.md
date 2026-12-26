---
title: Reach and Targets
---

# Reach and Targets

Your Slayer walks right until an enemy is within reach, then stops and attacks.
Your reach depends on the scenario you are in, and every skill's reach is counted from it.
Distances here are in the game's own units.

## A skill's reach

{reachFormula}

- Most skills hit **every** enemy within their reach: only projectiles pick one enemy, and no skill has a cap on how many enemies it hits.
- How a skill's hits land is its kind ([below](#kinds-of-hit)); the skill articles (such as [Fire Skills](../skills/fire-skills.md)) show its reach, targets, spread and hit area in every scenario: the Range column, and the hitboxes a skill's row opens.
- A line goes right only, from your feet, and hits every enemy it touches, with no cap.
  An enemy counts as soon as its body is touched: a stage enemy is {bodyWidth} × the stage's size wide, so a line of length L reaches enemies standing up to L + {halfBody} × that size ahead.
- One-by-one skills (Lightning, Thunder and Thunderbolt Slash, Power and Giga Impact) strike each enemy their line found {chainGap} apart ({chainGapFast} for Thunder and Thunderbolt Slash), nearest first, so the last of a long wave is hit well after the first.
- Random skills (Pillar of Fire, Ice Stone, Lightning Stroke) roll each hit on its own, anywhere from just ahead of you ({randomFrom}) to the end of their reach, and hit a small circle around that spot.
- Some skills' "range" is not a distance: for stacking passives it is how many times they stack, and for a charged skill the seconds it charges.

## Your reach

It is set by the scenario, not by your gear: nothing you equip or level changes it.

{reachTable}

## Kinds of hit

Every skill lands its hits in one of these ways:

{kindTable}

### Each skill that isn't a plain line

{detailTable}

## Too far away

{checkedCount} attack skills need an enemy close enough before they cast: within your reach plus the skill's own distance.
With none there, a skill you press shows "{tooFar}" and isn't cast, and [auto](auto.md) keeps trying it until an enemy comes near.
The rest cast with no enemy in sight.

## Where enemies stand

A stage's wave appears {waveAhead} units ahead of you, all at once.
Its enemies stand {enemyGap} × the stage's size apart, plus another {extraGap} for some of them, by one of {patterns} spacing patterns picked at random each wave; with no extra gap their bodies nearly touch.
Stages are {sizeLow} to {sizeHigh} in size, most of them {sizeCommon}.
You walk until the nearest enemy's body is within your reach, so it stands with its near edge at your reach.

## The Forest of Circulation

In the [Forest of Circulation](../combat/forest-of-circulation.md) a skill's reach counts from the nearest enemy instead of from your reach: it reaches {forestReach} past that enemy, plus {perRange} × the skill's range {offsetSign} {offsetSize}.
