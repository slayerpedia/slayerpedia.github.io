---
title: Attack
---

# Attack

**ATK** is the damage of your basic attack, and every skill deals a share of it.
It is one long product: each bracket below multiplies the others, so raising a small bracket helps more than raising a big one.

## The formula

{formula}

- This is the ATK your profile shows.
  A [critical hit or Death Strike](critical-hits-and-death-strike.md) multiplies it again.
- A **[basic attack](../skills/basic-attacks.md)** deals ATK (or its critical value), with no skill multiplier.
- A **skill hit** deals ATK × the skill's damage % × the skill bonuses of [Elemental Damage](elemental-damage.md).
- Then the target's own bonuses apply ([below](#on-the-enemy)).
  Enemies have no defense: what is left comes off their HP.

## The base

Three flat amounts, added together:

{baseTable}

…multiplied by **Character ATK**, 100 % plus:

{characterTable}

…plus the soul weapon, which only its own bonuses multiply:

{soulWeaponTable}

## Promotion

{promotionTable}

## Weapons

Your equipped [weapon](../upgrades/weapons.md) adds its value, and every [weapon](../upgrades/weapons.md) you own adds {owned} × its value (its Owned Bonus).
A weapon's value is its base × its level's factor: from {weaponLow} to {weaponHigh} at level 1, more with level and awakening.

## Extra ATK

One sum; its fractions are dropped.

{extraTable}

## ATK buffs

Skills, familiars and battles that add ATK while they last.
Different buffs add up; the same buff cast again only refreshes itself.

{buffTable}

Also: the familiars Ru (+{ruBonus} % for {ruTime}) and Mus (per enemy defeated), riding a [beast](../upgrades/beast.md) while hunting, the guild beast's wyvern buff, and some battles' own buffs (the [Dimensional Rift](../combat/dimensional-rift.md)'s fire shield break: +{riftBonus} % for {riftTime}).

## {sumName} and {mantraName} {#atk-sum}

- **{sumName}** ([Zeke's passive](../upgrades/zeke.md)): "ATK Sum" +{sumPerLevel} % a level, +{sumMax} % at level {sumLevel}, plus bond levels.
- **{mantraName}** (an Immortal skill): +{mantraStart} % plus {mantraStep} a level, +{mantraMax} % at level {mantraLevel}, without equipping it.

## The chain

After the brackets, each of these multiplies ATK on its own, in this order:

{chainTable}

In Dragon Valley battles, each [rune](../combat/dragon-valley-season-5.md#runes) adds its own multiplier: {valleyRunes}; and each Main course dish raises your guild members' ATK.

## Familiars' hits

A familiar's skill is a skill hit on your ATK with the familiar's damage %, then × its Attribute familiar's bonus, × "Familiar DMG" ([Familiar Proficiency](../upgrades/familiars.md), +{familiarDamage} % in all) and × {familiarBonusLevel} % per skill bonus level.
"Slayer DMG" is taken back out of familiars' hits.

## On the enemy

After the [hit roll](accuracy-and-dodge.md), a hit gets the bonuses that fit the enemy, each its own multiplier, then the [element wheel](elemental-damage.md) for skill hits:

{enemyTable}

**{kartName}** takes {kartRange} % of a normal monster's HP away with your first hit on it.

Enemies have no defense or resistance: after these bonuses, the whole hit comes off the enemy's HP.
A few bosses take less while shielded.
What enemies deal to you, and what reduces it, is on [HP and Recovery](hp-and-recovery.md).
