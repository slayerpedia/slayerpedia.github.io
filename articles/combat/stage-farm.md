---
title: Stage Farm
---

{infobox}

# Stage Farm

The stages are where every Slayer starts and where most of the game is spent.
There are {stageCount} of them in {areaCount} areas of {areaSize} ({firstArea} first, {lastArea} last).
In a stage, waves of {waveSize} small enemies walk in, one after another, and drop gold, EXP and more as they fall; this goes on as long as you stay, and goes on paying while you are away.
To move on to the next stage you beat the stage's boss: see [Stage Boss](stage-boss.md).
What the EXP does is in [Slayer Level](../upgrades/slayer-level.md).

## How it works

- **Stages and areas.**
  Every {areaSize} stages make an area with its own map, name and enemies ({enemyKinds} kinds of enemy in all).
  The first {ownNameAreas} areas give each stage a name of its own; later stages take the area's name and a numeral.
- **Waves.**
  A stage is played in rounds of {waves} waves.
  Each wave is the stage's enemy count ({waveSize}), each enemy picked at random from the stage's two or three kinds and set out in one of {formations} spacings.
  When a wave is gone the next walks in; after the {waves}th comes a **reward box** with {boxHp} times an enemy's HP, and breaking it drops {boxKills} kills' worth of gold and EXP.
  Then the round starts again.
  The bar at the top shows how far the round has gone.
- **The enemies don't fight back.**
  Every enemy of a stage has the stage's enemy HP and no attack at all: only the [boss](stage-boss.md#how-it-works) deals damage.
  They do have the stage's Dodge and Accuracy.
- **No element.**
  Stage enemies have no element, so element bonuses do nothing here.
- **Moving between stages.**
  The stage list opens any stage up to the highest one you have reached, area by area, so you can go back and farm an easier stage at any time.
  You can move {moves} times in a row; after that the game waits {moveWait} before the next move.
  You can't move during a boss fight.

## Rewards

### Each enemy defeated {#each-enemy}

- {gold}: the stage's gold, raised by your [gold bonuses](../stats/gold-and-exp.md) and the stage gold bonus ([below](#gold-bonus)), then a random {goldLow}–{goldHigh} % of it.
- {exp}: the stage's EXP, raised by your [EXP bonuses](../stats/gold-and-exp.md).
- {dice}: a {diceChance} chance of the stage's dice.
- {cube}: a {cubeChance} chance of the stage's cube amount (×{adCube} while the ad cube boost runs, and raised by cube events).
- Stones: the stage's stone chance of {stoneLow}–{stoneHigh} stones of one kind picked at random: {stoneNames}.
- {weapon} or {accessory}: the stage's gear chance (×{adEquip} while the ad gear boost runs) of one piece of the stage's gear: an accessory on every {gearEvery}th stage, a weapon on the rest.
  Which piece each stage drops is in [Gear drops](#gear-drops) below.
- Souls: once [Soul Weapons](../upgrades/soul-weapon.md) open (stage {soulStage}), from area {soulArea} on each kill has a {soulChance} chance of the area's souls (its amount give or take {soulSpread}).
  {soulKeep} times in 8 it is the area's own colour, otherwise another colour.
  The areas take turns: {soulRed}, {soulBlue}, {soulGreen}.

The amounts for every area are in the [list below](#areas): from {firstGold} and {firstExp} a kill at stage 1 to {lastGold} and {lastExp} at stage {lastStage}.

### Gear drops {#gear-drops}

Each piece of gear the stages drop, the stages it drops on (an accessory only on every {gearEvery}th) and its chance per enemy defeated, before the ad gear boost:

{gearTable}

### Stage gold bonus {#gold-bonus}

From stage {goldFrom} on, the highest stage you have cleared multiplies the gold every enemy drops, here and in the [Closed Mine](closed-mine.md): ×{firstFactor} once stage {goldFrom} is cleared, rising every {goldStep} stages to ×{lastFactor} at stage {lastFactorStage}.
The stage list marks each stage that raises it ("{clearGoldText}"), and the area list below shows the bonus each area's stages bring.

The bonus once each stage is cleared: find the stage's hundreds in the first column and its tens across the top.

{goldTable}

## Idle rewards

While the game is closed the stages keep paying.
Each stage has its own amounts a minute (the stage's info shows the gold and EXP a minute), and the reward always uses the highest stage you have reached, not the one you were on.
Come back after at least {offlineMin} and a reward button shows:

- {gold} and {exp}: the amount a minute times the minutes away, raised by your lasting [gold and EXP bonuses](../stats/gold-and-exp.md#where).
- {cube}: the amount a minute times the minutes, raised by your cube bonuses.
- Stones: the stone amount a minute times the minutes, split evenly over the four kinds ({stoneNames}).
- {dice} (from stage {diceFrom}), {white} (from stage {whiteFrom}, once [Soul Weapons](../upgrades/soul-weapon.md) are open) and {diamond} (from stage {diamondFrom}): the amount a minute times the minutes.
- At most {maxIdle} count.
  Watching an ad when you collect adds {adBonus} to every amount.

The amounts a minute for every area are in the list below: from {firstGoldIdle} and {firstExpIdle} at stage 1 to {lastGoldIdle} and {lastExpIdle} at stage {lastStage}.

## Gold ad

While you farm, a gold ad pops up every {adEvery} and stays for {adStays}, up to {adDaily} times a day.
It pays about {adMinutes} minutes of your highest stage's idle gold, more at the first stages, raised like the idle rewards.

## Every area {#areas}

One row per area of {areaSize} stages: its map and stages, its enemies (hover for the name) and how many come in a wave, the ranges over its stages of the enemies' HP, Dodge and Accuracy, what each kill drops (before boosts), the chances of stones, gear and the area's souls (with their amount), the idle rewards a minute, and the stage gold bonus its stages bring.
Its bosses are in [Stage Boss](stage-boss.md#areas).

{areaTables}
