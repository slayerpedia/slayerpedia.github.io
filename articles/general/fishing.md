---
title: Fishing
opens: 108
---

{infobox}

# {name}

Fishing is done in the [{squareName}](square.md): catch {fishCount} kinds of fish, sell them for {coinName}, buy better rods and fill the {catalogName} book for rewards.

## Getting started

{fisherPicture} Talk to **{fisherName}** by the water in the {squareName} ("{fisherWord}").
The first time, he walks you through a short lesson with {tutorialBait} bait; on the way he gives you {tutorialGifts}.

## Catching a fish

- **Cast.**
  Each cast uses one {bait}; you can hold up to {maxBait}.
  A fish bites after a random wait set by your rod (see [the rods](#rods)).
  Which fish bites, whether it is special and how big it is are decided by the game's server.
- **Reel it in.**
  A ring game starts: hold and release to keep your ring inside a band that moves, stops and dashes around.
  A catch bar starts at {catchStart} %, fills by {catchGain} % a second while you are in the band and drains by {catchLoss} % a second while you are out.
  At 100 % the fish is caught; at 0 % it gets away.
  Rarer fish move the band in harder patterns.
  A {stableKind} rod widens the band.
- **Your rod wears.**
  Rods have durability and break when it reaches 0; a broken rod must be repaired before you can fish again, at its repair price for every point missing.
- **Storage.**
  Caught fish go into your storage box ({firstSlots} slots at first).
  When it is full you must sell first.
  Fish you lock are kept when you sell all.
- You can't fish while a [tarot card](square.md#tarot) effect is on; cancel it first.

## Rods

Rods come in {tierCount} tiers.
Each tier has three kinds: **{swiftKind}** (fish bite sooner), **{stableKind}** (a wider band, so easier to reel in) and **{focusedKind}** (better odds of rare fish).
Better tiers last longer and bring rarer fish, but cost more to repair.
The rarity columns are the chance that a bite is a fish of that rarity; the server makes the roll.
Rods are bought once and kept; you pick which one to use.

{rodTable}

"Special fish" is how much more often the rod finds special fish than other rods.

## {shopTitle} and storage {#shop-and-storage}

- **{dailyName}:** {dailyGoods}.
  These reset every day.
- **{normalName}:** the rods above, each once.
- **Selling:** each fish sells for its price in the [fish list](#the-fish) (×{specialMultiplier} if special).
  {coinDescription}
- **{storageName}:** from {firstSlots} to {lastSlots} slots, {slotStep} slots a step, {stepCost} a step ({totalCost} for all {stepCount} steps).

## {catalogName}

The {catalogName} book (its only tab is {fishingTab}) has a page for every fish: whether you have caught the common and the special one, your {recordName}, total catches and the date of your first.
A kind counts once toward the rewards, the first time you catch either version, so {fishCount} kinds fill the book.
The rewards are claimed in the book:

{catalogTable}

The hat is also listed among the [Skins](skins.md).

## Rankings

Every catch is entered in three rankings: {rankLargest} (the largest fish), {rankSmallest} (the smallest) and {rankLastDigit} (the most fish whose size ends in the month's number after the decimal point).
The rankings are kept by the server.

## The fish

Every fish comes in a common and a rarer **special** version (left and right picture).
Each has a rarity from {lowestRarity} to {highestRarity} ({rarityCounts}) and an element.
A special fish sells for {specialMultiplier} times as much.
Each catch also has a size in {sizeUnit}, to one decimal, picked by the game's server.

{fishTable}

**Not the event fishing game.**
Some events have a separate **fishing minigame** in the event window, played with Fish Hooks from the event's daily missions: tap at the right moment to catch fish for event rewards.
It has its own rules and rewards and nothing to do with this fishing; see [Seasonal Events](../events/seasonal-events.md).
