---
title: Stage Boss
---

{infobox}

# Stage Boss

Every stage has a **{name}** that guards the way to the next one.
While you [farm a stage](stage-farm.md), you can challenge its boss whenever you like: beat it within {time} and you move on to the next stage.
There are {bossCount} different bosses over the {stageCount} stages, and clearing stages is what opens much of the game.

## How it works

- **Challenge.**
  The **{challenge}** button is there the whole time you are in a stage; the fight starts when you press it.
  Nothing has to be killed first.
- **The boss.**
  Each stage has its own boss with the stage's boss HP and {bossAtk} times the stage's boss ATK; unlike the stage's waves it hits back.
  {specialChance} of its attacks are special: it charges for {specialWait}, then hits for the same ATK and knocks you back {specialKnock} units.
  It has the stage's Dodge and Accuracy, and no element.
  Boss HP grows from {firstHp} at stage 1 to {lastHp} at stage {lastStage}.
- **Scenes.**
  The first and last stage of every area bring the boss in with a short scene and a warning; the others with a shorter one.
  Some bosses come with a story: the companions at stages {companionStages} and the boss of stage {sceneStage} (see [Story](story.md)).
- **{time}.**
  Beat the boss before the timer runs out; it starts to run with your first swing or skill.

## Win or lose

- **Win.**
  The stage is cleared and you move straight on to the next stage's waves.
  Clearing your highest stage for the first time raises it, which opens the next stage in the list and everything that waits for that stage ([below](#what-the-stages-open)).
- **First clears.**
  For the first {clearPanelStages} stages, a first clear also shows a reward screen worth {clearPanelTime} of the stage's [idle](stage-farm.md#idle-rewards) gold and EXP, which moves on by itself after {autoNext}.
- **Lose.**
  If time runs out or you fall, you go back to the same stage's waves.
  Nothing is lost and you never drop back a stage.
  The game does not retry the boss for you: press the button again when you are ready, or pick an easier stage from the [stage list](stage-farm.md#how-it-works) to farm.
- **Run.**
  From the {runPromotion} promotion on, a Run button shows {runDelay} into the fight and takes you back to the waves.
- **Stage {sceneStage}.**
  Its boss has a scene of its own the first time.
  Once it is cleared, a different, larger boss guards it when you come back.

## What the stages open

Clearing stages is how much of the game opens.
These open at a stage:

{opens}

## Every area's bosses {#areas}

One row per area of 20 stages: its map and stages, its bosses (hover for the name), and the ranges over its stages of the boss's HP, ATK (already ×{bossAtk}), Dodge and Accuracy, and size.
The area's enemies and drops are in [Stage Farm](stage-farm.md#areas).

{areaTables}

## Looks

### Area bosses {#area-bosses}

The boss of the last stage of each area:

{areaBosses}

### Named bosses {#named-bosses}

{namedCount} bosses of the early stages have a name of their own, shown above them with their kind:

{namedBosses}
