---
title: Critical Hits and Death Strike
---

# Critical Hits and Death Strike

A **critical hit** deals more damage than a normal one, and a **Death Strike** is a critical hit that deals more again.
Four stats decide them: {critChance} and {critDamage} for critical hits, {deathChance} and {deathDamage} for Death Strikes.
Enemies never land critical hits.

## The formulas

### The rolls

{rollFormula}

Every Death Strike is also a critical hit, so its chance is the two percentages multiplied.
{deathChance} can only be raised once {critChance} is {fullChance} %, so in practice every hit is critical by then and {deathChance} is the share of them that become Death Strikes.

### The damage

{damageFormula}

- **Normal damage** is the damage the hit would deal otherwise ([Attack](attack.md)).
- **{critDamage}** × {relicName} is the full {critDamage} below: the sum of its sources, multiplied by the relic.
- **{deathDamage}** starts at {deathStart} % and its gold upgrade adds {deathStep} % per level.

## {critChance} and {deathChance}

Each has one source, its [gold upgrade](../upgrades/slayer-level.md): +{probStep} % per level, {probMax} % at level {probLevels}.
The {deathChance} upgrade stays locked until {critChance} reaches {fullChance} %.
Nothing else in the game raises either.

## {critDamage}

{critDamageFormula}

The sum's fractions are dropped before the relic multiplies it.
This is the {critDamage} the stat page shows.

{critDamageSources}

### The relic

[{relic}](../upgrades/relics.md) gives its rate for its level's band of ten levels × its level: {relicFirst} at first, up to +{relicMax} % at level {relicLevel}, which multiplies critical damage by {relicMultiplier}; Hero's Legacy raises it further.

## {deathDamage}

Its [gold upgrade](../upgrades/slayer-level.md) adds +{deathStep} % per level.
Its top level starts at {deathCap}, and [Growth Knowledge](../combat/growth-knowledge.md) raises it: each stage cleared in all three of its strength paths adds that stage's levels, and the Superhuman Power path {knowledgeShare} % of them again; all of them together raise it to {deathTop}.

In a [Dragon Valley](../combat/dragon-valley.md) raid, holding the three [runes](../combat/dragon-valley-season-5.md#runes) {runeNames} gives the "{runeBonus}" bonus: +{runeSet} %, which multiplies Death Strike damage (only) by {runeMultiplier}.

## What can crit

- **Every [basic attack](../skills/basic-attacks.md) and every skill hit** rolls, each hit on its own, and so do burn ticks and familiars' skills.
  Once {critChance} and {deathChance} are both {fullChance} %, every skill hit deals Death Strike damage.
- **Never critical:** the final explosion of Rave, beasts' skills, spirits (they boost your damage or strike in their own ways) and companions (they don't attack).

## Fixed-stat battles

In some [Skill Mastery](../upgrades/skill-mastery.md) trials your own values are replaced: {critChance} {presetCritChance} %, {critDamage} {presetCritDamage} %, {deathChance} {presetDeathChance} % and {deathDamage} {presetDeathDamage} %, without the relic: every hit is a Death Strike for {presetMultiplier} × the normal damage.

## Example

With {critDamage} {exampleCritDamage} %, {relicName} at level {relicLevel} (+{relicMax} %) and {deathDamage} {exampleDeathDamage} %: a critical hit deals {exampleCrit} × the normal damage and a Death Strike {exampleDeath} ×.
