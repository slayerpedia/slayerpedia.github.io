---
title: Soul Weapon Engraving
opens: stage
---

{infobox}

# {name}

Engraving makes your equipped [Soul Weapon](soul-weapon.md) stronger.
It opens at **{opened}**, with the first soul weapon that has a board.
Soul weapons from {firstWeapon} (No. {firstNumber}) on have an engraving board, which you fill with **Soul Gems**.
You roll the gems with {chaosBold}, which the soul weapon itself gives once a day.

## How it works

- **Only the equipped soul weapon** can be engraved, and only its gems count.
- **Every gem** covers {cellsPerGem} squares of the board.
  It raises the soul weapon's ATK by a percentage (its main option) and gives one more stat (its additional option, set by its shape).
- **A full board** gives its completion bonus to your whole character's ATK and HP.
  Some [spirits'](spirits.md) bond passives raise the completion bonus of green, blue or red soul weapons.
- **{chaosName}:** with an engravable soul weapon equipped, defeat {killMax} enemies, then harvest {chaosName} once a day (the amount is the soul weapon's, below).
  Switching soul weapons while the count builds resets it.

## Every board

Each engravable soul weapon's board (its squares, and how many gems fill it), what a full board gives, and the {chaosName} it gives a day:

{boardTable}

## Soul Gems

You hold {gemSlots} gems.
**Change** replaces every gem you have not locked with new ones and costs the {chaosName} of your Chaos Level for each of them.
Each new gem gets one of the {shapeCount} shapes, all equally likely, a grade rolled from your Chaos Level's odds, and your Chaos Level as its level.

{gemTable}

A gem's main option is: Soul Weapon ATK + (its level's value below) × (its grade's factor) %.

## Chaos Level

Every {chaosName} spent on Change counts toward your Chaos Level (up to {topLevel}), which raises the cost, the gems' main option and their grade odds.
Levels 1–{shownEvery}, then every {shownEvery}th:

{levelTable}
