---
title: Accuracy and Dodge
---

# Accuracy and Dodge

{accuracy} decides how often your hits land, and {dodge} how often an enemy's attack misses you.
Enemies have both stats too.
Neither is a percentage: each roll sets one side's points against the other's, so a stat matters only next to the enemy's.

## The formulas

### An enemy attacks you

{youDodgeFormula}

A dodged attack does no damage and shows "Miss" over you.
Two Water skills dodge for you, whatever the enemy's {accuracy}: {dodgeAllSkill} dodges every attack while it lasts, and {dodgeOneSkill} dodges one attack outright and strikes back.
A few special attacks that take a share of your HP can't be dodged at all.

### You attack an enemy

{enemyDodgesFormula}

- **The skill's {accuracy}** is that skill's refinement option "{skillAccuracyOption}", {skillAccuracyRange} by its grade; {basicAccuracy} for basic attacks.
- **Your level** is your Slayer level: each level makes every enemy a little easier to hit.
- Damage over time never misses, and some bosses have moments where every hit misses (or can't be hit at all).

### Fixed-stat battles

Some [Skill Mastery](../upgrades/skill-mastery.md) trials give you fixed stats in place of your own: {accuracy} {presetAccuracy} and {dodge} {presetDodge}.
There the enemy dodges with its {dodge} ÷ (your {accuracy} + its {dodge}), with no skill or level term.

## Your {accuracy} and {dodge}

Each is the sum of everything below.
The stat page shows the same totals the rolls use.

{sumFormula}

{sourceTable}

### Outfits

Every outfit that adds {accuracy} or {dodge}, and what owning all of them gives:

{outfitTable}

### Soul gems

{gemTable}

### Refinement passives

Each of these skills adds its bonus once it has enough refinement options above Legend:

{passiveTable}

## Enemies

Each enemy's {accuracy} and {dodge} depend on its scenario, from the first area to the last:

{enemyTable}

## Examples

- A new Slayer ({accuracy} {baseAccuracy}, {dodge} {baseDodge}, level {startLevel}) on the first stage, whose enemies have {accuracy} {stageAccuracy} and {dodge} {stageDodge}: they dodge a basic attack {enemyDodgeChance} of the time, and you dodge theirs {youDodgeChance}.
- The last stages' enemies have up to {accuracy} {topAccuracy} and {dodge} {topDodge}.
  Dodging half their attacks takes {dodge} {topAccuracy}; letting them dodge only {smallDodgeShare} % of your hits takes {accuracy} + skill {accuracy} + level of {neededAccuracy}.
