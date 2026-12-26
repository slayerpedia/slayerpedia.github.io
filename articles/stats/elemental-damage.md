---
title: Elemental Damage
---

# Elemental Damage

Every attack skill has one of four elements: {elements}.
Its element decides which bonuses it gets, and against an enemy of the element it beats it deals double damage.
Familiars hit with their Attribute familiar's element.
Basic attacks never use the wheel.

## The wheel

Each element beats the next: {cycle}.
A skill hit on an enemy of the element it beats deals ×{strong}; on the element that beats it, ×{weak}; anything else is unchanged.
Enemies with no element take normal damage from everything.

{wheelTable}

## The formula

{formula}

- **Your damage** is your [Attack](attack.md), picked by the [critical roll](critical-hits-and-death-strike.md).
- **The skill's damage %** is its own, by level (the Skills pages: [Fire](../skills/fire-skills.md), [Water](../skills/water-skills.md), [Wind](../skills/wind-skills.md), [Earth](../skills/earth-skills.md)).
- Each bracket is its own multiplier: raising a small one helps more than raising a big one.
- Skills with no element (Rave, Mantra) skip the first five lines: they deal your damage × the lines from {altarName} on.
- Familiars' skills go through the same formula with their Attribute familiar's element, but without the event skill buffs, the guild bonus, refinement or Dragon Valley's own skill bonuses.

## Element damage

Each element has its own sum; the "all elements" sources add to all four.

{elementTable}

## Element bonuses

A second sum per element, multiplied on its own:

{bonusTable}

## Skill damage

- **{wisdomName}** ([Luna's passive](../upgrades/luna.md)): +{wisdomStep} % per level, up to {wisdomMax} %, plus bond levels; skills of the four elements only.
- **{altarName}** ([Familiars](../upgrades/familiars.md)): "Amplify Skill Dmg", +{altarTotal} % with every star reward; and the [Sealed Shrine](../upgrades/sealed-shrine.md)'s skill damage option, +{shrineSkill} % with every stage.
  These two add together and apply to every skill.
- **Skill Refinement** ([Refinement](../upgrades/skill-refinement.md)): "{refinementDamage}" {refinementDamageRange} per line on that skill, and damage against the element it beats {refinementBeatenRange} per line.
- **{blizzardName}**'s awakening ([Skill Mastery](../upgrades/skill-mastery.md)) adds +{blizzard} % against the element it beats.

## Skill buffs in battle

{buffCount} event skills raise element damage while they are active:

{buffTable}

In Lord battles, the "{lordBuff}" buff adds +{lordFire} % to {fire} skills.
In Dragon Valley, a rune can double skills' mana cost for +{valleyRune} % skill damage.

## Enemies' elements

Most enemies have no element: the stages and their bosses, [Story](../combat/story.md), Growth Knowledge and most Lord battles.
These have one:

- [Adventure](../combat/adventure.md): each quest's enemies have one ({adventureElements}).
- [Training Cave](../combat/training-cave.md): each area its own; [Closed Mine](../combat/closed-mine.md) and the [Dimensional Rift](../combat/dimensional-rift.md): a random one.
- [Companion battles](../upgrades/companions.md), some [promotion](../upgrades/promotions.md) bosses, [Dragon Valley](../combat/dragon-valley.md), guild requests and Skill Mastery trials set their own; a few bosses change element between phases.

Nothing resists elements: enemies take only the wheel's ×{weak}, and you take the same damage from every element.
