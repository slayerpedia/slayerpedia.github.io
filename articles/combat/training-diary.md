---
title: Training Diary
opens: 106
---

{infobox}

# {name}

The {name} opens at **{opened}**.
Once a day you spar with **{sepir}** for {time}: every one of her HP bars you break is a training point ({tp}TP).
Fill a stage's {tpMax} TP to earn [**stat points**](../upgrades/slayer-level.md#stat-points) along the way and **OVER POINTs** when you clear it; OVER POINTs raise how high your stats can be levelled.
There are {stageCount} stages, and each next one needs a higher player level.
While you wait for that level, **Additional Training** against the {dummy} gives EXP instead.

## How it works

- **{tpMax} HP bars.**
  {sepir} has a stack of {tpMax} HP bars, one per TP of the stage.
  You start each fight on the bar where you stopped last time, and every bar you break adds 1 TP.
  The fight lasts {time}; when time runs out or you leave, you keep the TP you made.
- **She can't hurt you.**
  Her attacks do no damage: they only knock you back, {knocks} into the fight.
- **Locked skills.**
  Skill slots {blocked} are locked when the fight starts.
  Her first attack opens slots {firstOpened}, the second {secondOpened} and the third {thirdOpened}, and their skills are ready at once.
- **Bars get tougher.**
  A bar's HP is the stage's (in the [list below](#every-stage)), and within a fight each next bar has {growth} % more HP than the one before: after 1,000 bars that is ×{growth1000}, after 5,000 ×{growth5000}.
  Every new fight starts again from the stage's HP.
- **One or all {bulk} at once.**
  A fight can spend 1 entry or all {bulk}; with {bulk} the TP of that one fight counts {bulk} times (never past the stage's {tpMax}).
- **Clearing a stage.**
  With {tpMax} TP, press the stage-up button: you get the stage's OVER POINTs and the TP bar starts again at 0 for the next stage.
  This needs your player level to reach the next stage's level; until it does, the Diary offers Additional Training ([below](#additional-training)).

{descriptionBox}

## Rewards

### Stat points

Each {spStep} TP of a stage ({spSteps} times a stage) gives that stage's stat points (SP), the points you also get {levelSp} of on every level-up and spend on your stats.
Every stage gives {spPerStep} SP a step, {spTotal} SP over all {stageCount} stages.

### OVER POINTs and the stats' level caps

Each stat you level with SP has a highest level.
Two things raise it: every stage you clear (by itself), and the stat's **training level**, bought with OVER POINTs (OP).
Each stage cleared gives {opPerStage} OP, {opTotal} OP in all.
Training levels open from stage 2, and each stage caps them (up to {topCap} from stage {stageCount}).
Raising every stat to training level {topCap} would take {costAll} OP, so you choose which stats to push.

{statTable}

So a stat's highest level is its untrained one, plus its step for each stage cleared, plus its step for each training level.
The last column is the most a stat can reach.

## Additional Training

When the stage's TP bar is full but your level is still below what the next stage needs, the Diary switches to **Additional Training**: a fight of {time} with the {dummy} on the Frozen Mist Forest, using the same daily entries.
The game's own words:

{additionalBox}

- **EXP by bars.**
  The dummy also has {tpMax} HP bars (each {growth} % tougher than the last).
  A fight gives the stage's most EXP × the share of the {tpMax} bars you broke, × {bulk} if you spent all {bulk} entries.
  No EXP boost applies.
- **Only when time runs out.**
  The EXP is given when the {time} end (or every bar is broken); if you leave or fall before that, the fight gives nothing.
- **The dummy can hurt you.**
  It knocks you back when {sepir} would, and every hit you land on it costs you {dummyHurt} of your max HP (damage over time doesn't).
  No skill slots are locked.
- Once your level is high enough, the Diary sends you back to clear the stage.

## Entering

- **Opens** at {opened}.
- **Entries:** {daily} a day, shared by the stage fights and Additional Training, free.
  They reset with the day.
- **Not during another battle.**
  The Diary can't be entered while a battle is going on.
- **Resetting** the training levels costs {resetCost}: every training level goes back to 0 and all the OP you earned is returned to be spent again.
  It also takes back the SP spent on your stats and returns them (the level-up SP and the Diary's) to be spent again.
  It needs at least one training level.

## Every stage

One row per stage: the player level it opens at, {sepir}'s HP per bar at the start of a fight, the highest training level during the stage, and the {dummy}'s HP per bar and the most {exp} an Additional Training fight gives while you wait for the next stage's level.
Every stage gives {spPerStep} SP per {spStep} TP ({spPerStage} a stage) and {opPerStage} OP when cleared.
After stage {stageCount} (cleared at level {maxNeeds}), the Diary is at MAX.

{stageTable}

## Looks

Two foes, each on its own field.
{sepir} talks while you fight ({sepirQuotes} …, {sepirLineCount} lines) and calls "{sepirStop}" when you break her last bar; the {dummy} only creaks ({dummyQuotes}) and ends with "{dummyStop}".

{looks}
