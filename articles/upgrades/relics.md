---
title: Relics
opens: 201
---

{infobox}

# {name}

The {name} open at **{opened}**.
Every relic you own works at once; there is nothing to equip.
You get them from [summons](#getting-relics) and level them by spending copies, each try with a chance to succeed.
Once every relic is at its max level, {legacy} opens: there each relic awakens under a new name and can amplify its effect by up to {bestBonus} %.

## What relics give

A relic's effect is its **level × a rate**, and the rate goes up every {band} levels.
The whole level takes the new rate: {exampleName} gives {valueBefore} % at level {levelBefore} and {valueAfter} % at level {levelAfter}.
Accuracy and Dodge are points; the rest are percentages.
The elemental relics raise the damage of skills of their element.

{giveTable}

The last column is the most {legacy} can add: {factorText}, never below the plain effect; with all {slotsMax} Glory slots and no Despair that is +{bestBonus} %.

## Enhancing

Each try costs **{copies} copy** of the relic, whether it works or not, and a success raises the level by one.
The chance falls as the level rises:

{chanceTable}

It drops {firstDrop} % at level 1 and {stepDrop} % per level after, down to {floorChance} from level {floorFrom}.
On average a relic takes:

{copiesTable}

About {allCopies} copies to bring all {relicCount} to their max.
Spare copies of a relic at its max level can be refunded for {refund} each, until you first enter {legacy}; after that they are kept as material.

## Getting relics

One summon costs {oneCost} or {oneTickets} {ticket}; the big summon gives {bigCount} relics for {bigCost} or {bigTickets} tickets.
Tickets are used first.
The game says every relic has the same chance ({evenChance} each).

{postedLine}

Once every relic is at its max level, summons stop ({summonsStopped}); after refunding the spares they need {legacy} unlocked, and work again once you have entered it.

### {conversion} {#relic-conversion}

In {legacy}, spare copies of any relics convert: every {exchangeCost} make {exchangeGain} of the relic you pick.

## {legacy} {#heros-legacy}

{legacy} opens once **every relic is at its max level and has no spare copies** (refund them first).
It gives each relic its awakened name and lets you amplify its effect through **{inherit}**.

### {inherit} {#inheritance}

- Starting costs **{inheritCost} copies** of the relic.
- There are as many **Memory of Glory** slots as **Memory of Despair** slots (the Inheritor level sets how many).
  Trying a slot costs {tryCost} Spirit Power.
  A Glory that lands adds {glory} % to the relic's effect; a Despair that lands takes {despair} % off.
  The total never goes below 0 %.
- One chance is shared by every try: it starts at {startChance}, a success lowers it and a failure raises it ({changeStep} % steps, between {minChance} and {startChance}).
  For a Despair slot, "success" means the Despair lands, so a run of good luck on Glory makes Despair less likely too.
- **{mental}**: a few extra tries (one per slot) that give back {mentalRecover} Spirit Power on success.
- When done, compare the result with the relic's current memory and keep either one.
  Abandoning keeps the old effect and loses the copies.
- Higher Inheritor levels lock some slots in advance (Glory as landed, Despair as missed); each locked Glory starts the chance {changeStep} % lower, each locked Despair {changeStep} % higher.

### {masteryName} level {#inheritor-level}

Each {inherit} you start gives {masteryFactor} EXP per slot.
With enough EXP, the level-up itself takes time, and no inheritance can run meanwhile.
Each level-up can be sped up {skipCount} times for {skipCost} ({skipTime} each) and {skipAdsCount} times with an ad ({skipAdsTime} each).
The table shows each level's totals; **Relic ATK/HP** multiplies your ATK and HP.

{masteryTable}

### Special conditions {#special-conditions}

Meeting a level's condition fills its EXP at once (the counts are the memories the relics keep):

{conditionTable}

## Legends

Each relic with its awakened look, name and story from {legacy}:

{legendTable}
