---
title: Slayer Level
---

{infobox}

# Slayer Level

Your Slayer has a level, from {start} to {maxLevel}.
Battles give {exp}; when the bar is full you press **{levelUpButton}** to spend it, and each level gives {pointsPerLevel} **stat points** for the seven stats of the stat page.
Beside them, seven stat upgrades are bought with {gold}: {atkName}, {hpName}, {healName} and the critical-hit rates.
[{knowledgeName}](../combat/growth-knowledge.md), from a later promotion, raises them further.
Many systems open at a Slayer level.

## Levels and EXP

- **Leveling up is by hand.**
  EXP collects in the bar; {levelUpButton} spends one level's worth (hold it to repeat).
  EXP past the bar is kept for the next level.
- **{pointsPerLevel} stat points a level**, so {totalPoints} by level {maxLevel} (the [Training Diary](../combat/training-diary.md) gives more).
- **The level cap** is {maxLevel}; the EXP is already set up to level {tableMax}, so an update can raise the cap.

The EXP a level takes, and in all from level {start}:

{expTable}

## Stat points

Each stat point raises one of seven stats by one level.
What a level gives:

{statTable}

Each stat has a highest level, raised by the [Training Diary](../combat/training-diary.md).
From level {latentLevel} [Latent Power](latent-power.md) makes each level of {latentStats} give more.
Resetting all your stat points costs {resetCost}.

## Gold upgrades

Seven stats are raised level by level with {gold}.
{atkName}, {hpName} and {healName} are flat amounts added to the base your other bonuses multiply; the other four are percentages.
The price of the next level grows with the level; the table gives it at some levels, and the gold to take an upgrade from level 0 to its cap.

{upgradeTable}

* plus what {knowledgeName} adds.

- **{atkName}, {hpName}, {healName}** give the level times its number of digits less one (×1 from level 10, ×2 from 100, ×3 from 1,000 …; {hpName} {hpTimes} times as much).
  At {specialLevels} the slot stops on a special upgrade button showing the new multiplier; pressing it takes the step.
- **{dsName} and {dspName}** are locked until {critName} reaches level {critUnlock}.
- **{dsName}** stops at level {dsCap} at first; every [{knowledgeName}](../combat/growth-knowledge.md) stage you finish raises it.

## What opens at a level

{opensTable}

Stages are in [Stage Boss](../combat/stage-boss.md); EXP per kill and while away is in [Stage Farm](../combat/stage-farm.md#each-enemy).
