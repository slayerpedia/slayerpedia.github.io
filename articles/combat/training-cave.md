---
title: Training Cave
opens: 102
---

{infobox}

# {name}

The {name} opens at **{opened}**.
Pick an area, then beat {enemies} giant enemies in {time}: every hit and kill gives EXP, and each kill can drop a [class](../upgrades/class.md).
You get {free} free entries a day and {paid} more for {featherCost} each.
There are {areaCount} areas in pages of {page}; later areas have far stronger enemies and give far more EXP.

## How it works

- **{enemies} enemies, one at a time.**
  Defeat all {enemies} within **{time}**.
  Each is the area's enemy, with {size} times its usual HP.
- **Nothing is lost.**
  When time runs out or you fall, the run ends with the result screen as if you had cleared it: you keep all the EXP and classes picked up so far.
- **Elements.**
  Each area's enemy has an element, in a cycle of {cycle} areas.
  Hitting it with the element it is weak to deals **×{win}** damage; the element it resists deals **×{lose}**.
  The game shows the element's icon next to the area.

{elementCycle}

The cycle repeats every {cycle} areas, so the last digit of the area number tells its element.

{elementTable}

## Rewards

### {exp}

Each enemy drops {expName} boxes as it loses HP: {boxPerStep} boxes each time its HP falls below {steps}, and {boxDeath} more when it dies: **{perEnemy} boxes per enemy**, {perRun} in a full run.
Each box is worth the area's EXP, raised by your [EXP bonuses](../stats/gold-and-exp.md) (such as {scroll}, which the game offers when you pick an area).
Before boosts:

{expTable}

### Classes

Each enemy defeated rolls once for a class: which class, and the chance, depend on the area (every area is in the [list below](#every-area)).
A dropped class comes to you once you have walked past it, so one from the last enemy may be missing from the result screen; you still get it.
What a class does is in the [Class](../upgrades/class.md) article.

{dropTable}

## Entering

- **Opens** at {opened}.
- **Entries:** {free} free a day, then {paid} more for {featherCost} each: {perDay} a day.
  They reset with the day.
- **Areas** come in pages of {page}.
  The first page (areas 1–{page}) is open from the start; each next page needs a higher best stage: areas {secondPage} need stage {secondStage}, then {stageStep} more per page, up to areas {lastPage} at stage {lastStage}.
  Any area of an open page can be picked.
- **Auto entry:** with the auto box ticked, the game re-enters the same area {autoWait} after each run (using {featherName} once the free entries are gone), until the day's entries or your feathers run out.

## Every area

One row per page of {page} areas: the best stage it needs, the enemy of each of its areas in order (hover for the name), and the ranges of their stats over the page (HP includes the ×{size}).
The class drop is per enemy; the class names are in [Rewards](#rewards).
An area's element follows the cycle [above](#how-it-works).

{areaTables}
