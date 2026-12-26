---
title: Forest of Circulation
opens: 202
---

{infobox}

# {name}

The {name} opens at **{opened}**, with the [Spirits](../upgrades/spirits.md).
Pick a difficulty, then break {crystals} crystals ({waves} waves of {perWave}) in {time}: every crystal broken gives {mana}, which levels up your spirits.
You get {free} entries a day, and more with {feather}.
There are {difficultyCount} difficulties; each {perCrystal} you clear also unlocks a crystal of the Fountain of Circulation's Awakening (in the [Spirits](../upgrades/spirits.md) article).

## How it works

- **{waves} waves of {perWave} crystals.**
  The next wave comes when all {perWave} are broken.
  Each wave's crystals have **{growth} % more HP** than the last, so wave {waves}'s have about ×{waveFactor} the first's.
- **{lives} HP bars each.**
  A crystal's HP bar refills {refills} times before it breaks, so it takes {lives} times the HP shown to break one.
  Damage left over when a bar empties is lost, so breaking one takes at least {lives} hits.
- **{time}**, and every crystal broken gives back {timeBack} (never above {time}).
  The crystals never attack: the run ends when the time runs out or all {crystals} are broken, and you keep the {manaName} of every crystal broken.
- **Reach.**
  Your attack reach is {reach}; your skills' reach is counted from the nearest crystal (plus {skillReach}) instead of from you.
  A crystal that breaks less than {pushWithin} units from you pushes you back {push} units; that cuts off a swing, but not a skill you are casting.

## Rewards

### {mana}

Each crystal broken gives the difficulty's {manaName} (every difficulty is in the [list below](#every-difficulty)), so a full run gives {crystals} times that.
The game shows that full-run amount when you pick a difficulty.
Then:

**reward** = per crystal × crystals broken × entries spent, × {bonusFactor} on a difficulty cleared before, then + every % bonus below (added together).

{bonusTable}

The ×{bonusFactor} is the game's "{clearNote}" note: the first clear of a difficulty pays the plain amount, every later run of it pays {bonusExtra} % more.

### The Fountain of Circulation

The Forest's best cleared difficulty unlocks the Fountain of Circulation's Awakening (a spirit system, in the [Spirits](../upgrades/spirits.md) article): crystal c of stage s needs difficulty {perStage} × (s − 1) + {perCrystal} × c, so every {perCrystal} difficulties unlock the next crystal, {perStage} a stage, and difficulty {lastDifficulty} the last (stage {lastStage}, crystal {fountainCrystals}).
The list below marks each.

## Entering

- **Opens** at {opened}, in the [Adventure](adventure.md) menu (its Dungeons tab).
- **{free} entries a day**, reset with the day.
  One run can spend {freeChoices} of them at once (as many as are left), and its reward is multiplied by that number.
- **{feather}:** once the day's entries are used, a run can spend {featherName}s instead: {featherChoices}.
  The reward is again multiplied by the number spent.
  These runs don't count against the day's entries.
- **Difficulties:** the list shows {shown} at a time: the block of {block} holding your best cleared difficulty and the next {block}.
  So you can always try up to {block} past the end of your best's block (difficulties 1–{block} before any clear), up to {lastDifficulty}.
  Clearing a higher difficulty than your best raises it.
  The game remembers the difficulty you entered last.

## Every difficulty

One row per difficulty: the HP of one crystal's bar in the first and the last wave (each crystal has {lives} bars), the {manaName} per crystal, a full run of {crystals} crystals for one entry before the % bonuses, the same replayed, and the Fountain crystal it unlocks.

{difficultyTables}

## Looks

Every run is fought in the Spirit Forest (pictured at the right).
The enemies are Mana Crystals, each one of {kindCount} kinds picked at random.
A crystal crumbles a step each time its HP bar is emptied, and breaks the {lives}th time; each row is one kind, from whole to its last bar:

{looks}
