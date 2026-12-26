---
title: Latent Power
opens: 104
---

{infobox}

# {name}

{name} opens at **{opened}**: {slots} slots that make every stat level of ATK, HP, HP Recovery, CRIT Dmg and Extra Gold worth more, and more again the higher your level.
You open its slots with {power}; from **{awakenOpened}**, {awaken} multiplies the same growth with {spark}.
Both currencies come from the [{shelter}](../combat/shelter-of-sleeping-flame.md).

## What it gives

Each stat on the stats page gives a fixed amount per stat level.
Latent Power adds to that amount: every point a stat has across the {slots} slots adds a little per stat level **for every player level above {base}**.
It only works from level {firstLevel} on (the level it opens).
So per stat level:

**growth × (1 + points × (your level − {base}) × rate)**, then × the {awaken} bonus.

{giveTable}

Example: with {examplePoints} ATK points at level {exampleLevel}, every ATK stat level gives {exampleGrowth} ATK instead of {exampleBase}.
The [{shrine}](sealed-shrine.md)'s Dragon statue raises the points' effect further.

## Slots

There are {slots} slots, each with a value for all five stats.
A slot can be **opened {opens} times**; every opening adds to each of its five values: {openInfo}

{slotTable}

Defeating the dragon of the {shelter} sets every slot for good: the open and reset buttons are gone after it.

## {awaken} {#awaken-latent-power}

Opens at **{awakenOpened}**.
{awakenInfo1} {awakenInfo2}

- There are {gradeCount} grades of {levelCount} levels (0–{topLevel}).
  Each level needs **{sparks} sparks** spread over the five statues.
- Once a statue has {need} sparks at a level, its stat gets that level's bonus.
  With {sparks} sparks you awaken the next level; at level {topLevel} the same breaks through to the next grade.
  Bonuses multiply and are kept.
- The bonus multiplies a stat's whole growth per stat level, Latent Power included.
- **{igniteName}**: pays the level's price in {spark} and always lights 1 spark.
- **{randomName}**: costs {randomLow}–{randomHigh} % of that price (shown before you pick) and changes the sparks by a random amount; {randomInfo}

{igniteTable}

On average a Random Ignite gives {average} {sparkWord}, the same as {igniteName}: it pays off when its price is below {igniteName}'s.

{gradeTable}

The prices are in {spark}; "sparks for the grade" is {sparks} × each level's price, using {igniteName} only.

## Getting Dragon Power and Sparks

Both come from the [**{shelter}**](../combat/shelter-of-sleeping-flame.md), where you pick which one you want (the two share their entries); its page has the dragons, their HP and every difficulty's rewards:

- {power}: the more waves you clear, the more you get, and more again the higher your best stage (above stage {shelterFrom}, each wave gives {shelterShare} % of a Dragon Power per 100 stages).
  The [{treeName}](memory-tree.md)'s "{treeLeaves}" leaves raise it by up to {treeBonus} ({treeCount} leaves, all grown).
- {spark}: fight the dragon at a difficulty up to one above your best ({fights} difficulties).
  The [{starName}](constellation-of-light.md) has "{starLeaf}" stars, but the game never applies them on your device.

## Colours

Every value in a slot, and each slot's total, is coloured by how high it is:

{colourTable}
