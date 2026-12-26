---
title: Growth Knowledge
opens: promotion 4
---

{infobox}

# {name}

{name} is a ladder of {stageCount} stages, each of four boss battles: **{titleAtk}**, **{titleHp}**, **{titleHeal}** and **{titleDeathStrike}**.
It opens at **{opened}**.
The first three raise your {statAtk}, {statHp} and {statHeal} for good, and together they and {titleDeathStrike} raise the highest level of the {statDeathStrike} [gold upgrade](../upgrades/slayer-level.md).

## How it works

- **A battle.**
  One boss and nothing else, against the clock: {titleAtk} {timeAtk}, {titleHp} {timeHp}, {titleHeal} {timeHeal}, {titleDeathStrike} {timeDeathStrike}.
  The bosses never hit you (their ATK is {bossAtk}), so a battle is a test of your damage: bring the boss's HP down in time.
  There is no entry cost, and losing costs nothing.
- **One at a time.**
  In each of the four lines, only the next stage after the last you cleared can be fought.
- **{titleAtk}, {titleHp}, {titleHeal}** each need your {statAtk}, {statHp} or {statHeal} [gold upgrade](../upgrades/slayer-level.md) at the stage's level (the same for all three: {firstLevel} at stage {firstStage}, {lastLevel} at stage {lastStage}).
- **{titleDeathStrike}** opens when all three battles of the same stage are cleared.
  Its boss changes form every {changeEvery}: {statAtk} → {statHp} → {statHeal} → {statAtk} … (the first stage starts as {statAtk}, the second as {statHp}, the third as {statHeal}, and so on).
  As {statAtk} it knocks you back when it changes, as {statHp} it takes a shield that cuts your damage to a third (÷{shield}), as {statHeal} it heals {heal} of its HP.
- **The boss's HP** is {hpFactor} times the stage's enemy HP: {titleHp}'s is {ratioHp} times {titleAtk}'s, {titleHeal}'s {ratioHeal} times, {titleDeathStrike}'s the same as {titleAtk}'s.
  Your Accuracy against the boss's Dodge decides how many of your hits land.

## What it gives

- **{titleAtk} / {titleHp} / {titleHeal}:** each clear adds its stage's amount of {statAtk}, {statHp} or {statHeal} for good, a flat amount added to the base your other bonuses multiply (with the gold upgrade's and the stat points').
  All {stageCount} stages give {totalAtk}, {totalHp} and {totalHeal}.
- **{statDeathStrike} max level:** the {statDeathStrike} upgrade stops at Lv {baseCap}.
  Each stage whose three battles are all cleared raises that by its step (+{firstStep} at stage {firstStage}, +{lastStep} at stage {lastStage}); clearing its {titleDeathStrike} adds {bonusPercent} of the step again (rounded down).
  With every stage cleared the cap would be Lv {fullCap}.

**Only {reachableStages} stages for now.**
Stage {nextStage} and later ask for an upgrade level above {goldCap}, the highest the {statAtk}, {statHp} and {statHeal} upgrades can reach today, so they can't be fought until a game update raises it.
Through stage {reachableStages} the ladder gives {reachAtk}, {reachHp}, {reachHeal} and a {statDeathStrike} cap of Lv {reachCap}.

## Every stage

One row per stage: the upgrade level its first three battles need (grey: above today's cap), what each gives and its boss's HP (below), the {statDeathStrike} max-level step for clearing all three and for {titleDeathStrike} (with its boss's HP), and the bosses' Dodge.

{stageFolds}
