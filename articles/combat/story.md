---
title: Story
opens: promotion 3
---

{infobox}

# {name}

The {name} is the game's story mode: {episodeCount} episodes of the main story, {chapterCount} chapters in all, each a scene followed by a battle, and side stories for the companions.
Each chapter can be played at {difficultyCount} difficulties ({difficulties}), and the first clear of a chapter at each difficulty gives a reward.
The {name} opens at **{opened}**.

## How it works

- **Opening.**
  Until you do, the game says "{lockText}"
  Its window has two tabs: {mainTab}, the main story, and {sideTab}, the companions' side stories.
- **Difficulties.**
  Pick {difficulties}: all are open from the start.
  Each difficulty keeps its own progress through the same {chapterCount} chapters; harder ones have stronger enemies and their own rewards.
- **One chapter at a time.**
  Chapters are played in order: only the next one can be started, the ones before it show as cleared, and an episode opens when the chapter before it is cleared.
- **A chapter** is an opening scene, a battle and a closing scene.
  Every battle has a time limit ({shortestTime} to {longestTime}), and {bossCount} of the {chapterCount} end with a boss.
- **Three kinds of battle.**
  Wave after wave, each coming once the last is beaten; the boss alone; or a number of enemies to beat, with more walking in whenever {nextWaveAt} or fewer are left.
- **Rewards** are paid once, for the first clear of each chapter at each difficulty: {rewardNames}.
- **Watching again.**
  A cleared chapter can be replayed to watch its story.
  A chapter whose scene you have already seen offers a button that skips straight to the battle.

## Episodes

The main story's episodes and their chapters, each pictured by the place its last battle is fought in:

{episodeCards}

## Rewards

Everything the main story pays for the first clears, by difficulty: {totals}.

## Companion side stories {#side-stories}

The {sideTab} tab holds a side story for each [companion](../upgrades/companions.md).
These chapters are scenes only, with no battle.
Each one asks for that companion's class: the chapter stays locked, showing "{classLockText}", until the companion reaches it through VS fights.
The tab itself appears once a companion is one class short of the first chapter (class {tabClass}).
Within a story the chapters still go in order.
All of them pay {sideTotals} in all.

{sideTable}

{unreleased}

## Story at the stage bosses

- **Meeting the companions.**
  The first time you reach the boss of {meetStages}, a short scene plays before the fight in which {meetCompanions} (in that order) first meets the Slayer and joins you as a [companion](../upgrades/companions.md).
  These scenes are made like the story's chapters.
  See [Stage Boss](stage-boss.md).
- **Stage {specialStage}.**
  Clearing stage {specialStage} for the first time plays a story scene of its own.

## Every chapter

One row per chapter: the enemies of its waves and its boss (hover for the name), what there is to beat and the time limit, and, for each difficulty, the first-clear reward and the chapter's base enemy HP and ATK (each enemy's own strength multiplies them).

{chapterFolds}
