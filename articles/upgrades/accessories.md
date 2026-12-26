---
title: Accessories
---

{infobox}

# Accessories

You get accessories by summoning, by combining {combine} of one into the next, and as drops on every {stageEvery}th stage.
You level them with {cube}.
The top one, {topName}, is made from {materialName} and awakens to raise every accessory's level cap.

## What an accessory gives

An accessory's value grows with its level, and gives:

- **Equipped:** its full value as **{hpName}**.
  Only one accessory can be equipped.
- **Owned:** {ownedShare} % of its value as {hpName}, for every accessory you own, the equipped one included.
- **Owned, {manaGrade} and up:** {manaChargeName}, {manaName} and, from {expGrade}, {expName}, again for every one you own.
  The mana bonuses are fixed; the EXP bonus grows by {expPerLevel} % of itself with every level.

Equipped and owned HP add up and multiply your HP (and your HP recovery): HP × (100 % + equipped + owned).
{manaName} raises your mana pool, {manaChargeName} how fast it refills.

Levelling costs {cube}.
The max level is **{maxBase}** for every accessory, +{perAwakening} for each awakening of {topName}, up to **{maxAll}** after all {awakenings}.
{topName}'s own value and bonuses also grow as it [awakens](#awakening).

{giveTable}

### How the value grows

Every accessory grows the same way (the same curve as weapons and classes): its value at a level is its value at level 0 times:

{growthTable}

## Getting accessories

### {summonTitle}

A summon gives {summonOptions}.
Tickets are used first when you have enough.
Which grade you get depends on your **{levelTitle}**, which rises with the number of summons:

{oddsTable}

{postedRates}

The game shows only each grade's chance.
The publisher's posted rates also split it among the grade's {splitCount} accessories, the same way in every grade and at every summon level; the weakest is the most likely:

{splitTable}

{topName} can't be summoned.

Levels also give one-time rewards, claimed at the level the game shows on them:

{rewardTable}

From level {stackLevel} on ({stackAt} summons in all), every {stackEvery} more summons fill a gauge that gives {materialGrade} accessories.

### Combining

{combine} copies of an accessory combine into 1 of the next.
**{fusionName}** combines everything in one go, passing the leftovers up, as far as {fusionTop}.
{topName} is made from {combine} × {materialName}, one at a time, and only while you don't have it.

### Stage drops and chests

On every {stageEvery}th stage, enemies drop accessories: which accessory drops on which stages, and how often, is in [Stage Farm](../combat/stage-farm.md#gear-drops).
Some random chests can hold an accessory too: see the publisher's {chestLink}.

## Awakening

Only {topName} awakens, {awakenings} times, and only once you have learned **{skillName}**.
Each awakening costs copies of {materialWho}, {shard}, or both, and:

- raises **every accessory's** level cap by {perAwakening};
- raises {topName}'s own value and its owned bonuses (they replace its base ones);
- every {lookEvery} awakenings, gives {topName} a new look.

{awakeningTable}

### {shardName}

{refineText}
Refining one {refineWho} gives, at random:

{refineTable}

That is {shardAverage} {shardName} on average.
You can't refine while you hold {shardLimit} or more.
Refining opens at class awakening {classTimes}, weapon or accessory awakening {equipTimes}, or a spirit's {spiritTimes}th Immortal awakening.

### {blackName}

Once you have claimed the Black Orb awakening reward, each awakening also gives back {black}: one for each {materialName} it used, or {blackStep} for a step paid only in {shardName}.

## Looks

{topName} changes its look as it [awakens](#awakening), and shows a star for each awakening past the last new look:

{awakeningLooks}
