---
title: Mana
---

# Mana

**Mana** pays for your skills; **Mana Recovery** decides how fast it comes back.
With nothing that raises them you have {base} mana and get back {baseSecond} a second.

## The formulas

{formula}

- Sources inside one bracket add; the brackets multiply.
  The Extra sums drop their fractions.
- The Mana Recovery on your stat screen isn't the mana you get a second: that is {perSecond} times it.
- Every battle, and every round of a stage, starts with full mana.
  Raising Max Mana during a battle doesn't fill the new part.
- Recovery ticks on game time: it pauses while time is stopped, and stops while you are dead.

## What raises them

{sourceTable}

An accessory's level doesn't change its mana bonuses.

## What skills cost

- A skill costs up to {topCost} mana, whatever its level; each skill's cost is in the Skills articles, one per element: [Fire](../skills/fire-skills.md), [Water](../skills/water-skills.md), [Wind](../skills/wind-skills.md), [Earth](../skills/earth-skills.md) and [Immortal](../skills/immortal-skills.md).
  Passives cost nothing.
- You pay when you cast.
  {raveName} pays at its strike, not when it starts to charge.
- **Not enough mana:** the skill isn't cast ("{shortText}") and stays ready.
  [Auto](auto.md) tries it again on a later turn.
- **[Skill Refinement](../upgrades/skill-refinement.md)** "{savingName}": {savingRange} % a line off that skill's cost, which is then rounded down.
  Buffs, {meditationName} and {raveName} always cost their full mana.
- **{fulgurousName}** costs {fulgurousCost}, and {fulgurousSaves} less from Skill Awakening {fulgurousAwakening}.

## Skills that give or take mana

- **{blessingName}** gives {blessingGives} of Max Mana at once.
  It isn't cast while your mana is full.
- **{lifeName}** gives {lifeGives} of Max Mana at any level, and heals you.
  It isn't cast while both your HP and your mana are full.
- **{punishmentName}** costs {punishmentCost} to cast, then {punishmentHit} for each basic attack that hits while it lasts.
  It ends early if a hit finds you with less than that.

## In some modes

- Some [companion](../upgrades/companions.md#vs-fights) battles start you with less mana, and keep you below that.
- "{penaltyName}" is a handicap of the [Guild Request](../general/guild.md#guild-request) and a Nightmare penalty of the [Spacetime Fracture](../events/spacetime-fracture.md).
- In [Dragon Valley](../combat/dragon-valley.md), a rune can double what skills cost.
- Some [Skill Mastery](../upgrades/skill-mastery.md) trials give you fixed stats in place of your own: {presetMana} mana and {presetRecovery} Mana Recovery.
