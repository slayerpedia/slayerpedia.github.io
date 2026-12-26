---
title: Closed Mine
opens: 101
---

{infobox}

# {name}

{description}
The {name} opens at **{opened}**.
It has {floorCount} floors of {areas} areas.
Each entry costs {minFeathers} to {maxFeathers} {feathers}s, and everything you pick up is multiplied by the feathers you spent.
In {time} you cut through {waves} waves of {waveSizes} small enemies (the fifth area of a floor ends with its boss), and each kill drops gold, EXP, sometimes {cubeName}s and stones, and now and then a {box} opened at the end.

## How it works

- **Floors and areas.**
  Pick a floor, then one of its {areas} areas.
  Deeper floors and later areas have stronger enemies and better drops.
- **{waves} waves in {time}.**
  Each wave is a line of {waveSizes} enemies; the next wave comes when the last enemy of a wave falls.
  An area holds {areaEnemies} enemies in all.
  In each floor's fifth area the fifth wave is the floor's **boss**: {bossHp} times the HP and {bossAtk} times the ATK of an ordinary enemy of the area.
  {bossSpecialChance} of its attacks are special: it charges for {bossSpecialWait}, then hits for the same ATK and knocks you back {bossSpecialKnock} units.
  Beating the last wave or the boss clears the area.
- **Nothing is lost.**
  When time runs out or you fall, the run ends with the same result screen as a clear: you keep everything picked up so far, and the Mineral Boxes are still opened.
- **A random element.**
  Each run gives all the enemies one element, picked at random from the four (its icon is shown by the title).
  Hitting them with the element they are weak to deals ×{win} damage, as in the [Training Cave](training-cave.md).
- **Glow Feathers multiply.**
  You pay {minFeathers}–{maxFeathers} {feathers}s for an entry (the [daily quests](../general/quests.md) give some).
  With {moreFeathers}, every gold, EXP, cube and stone drop and every Mineral Box item is multiplied by that many.

## Rewards

### Each enemy defeated

- {gold}: the floor's gold amount, raised by your [gold bonuses](../stats/gold-and-exp.md) and the [stage gold bonus](stage-farm.md#gold-bonus), then a random {goldLow}–{goldHigh} % of it.
- {exp}: the area's EXP, raised by your EXP bonuses.
- {cube}: a {cubeChance} chance of the area's cube amount (×{cubeAd} while the ad cube boost runs, and raised by cube events).
- Stones: the area's stone chance ({stoneChances}) of {stoneLow}–{stoneHigh} of one stone picked at random: {stones}.
- {box}: a {boxChance} chance, up to {boxMax} boxes a run.

All of these are multiplied by the feathers you spent.
The amounts for every area are in the [list below](#every-floor): from {firstKill} a kill on floor 1 to {lastKill} on floor {floorCount}.

### {boxName}

The boxes are opened on the result screen.
Each box gives one of these: {boxItems}.
The amount is the area's box amount for that item (gold and EXP are worked out by the game's server) times a multiplier the box rolls: {factors}; then times the feathers spent.

## Entering

- **Opens** at {opened}, as a tab of the dungeons, in the [Adventure](adventure.md) menu.
- **Floors** open one at a time: floor 1 is open at the start, and clearing area {areas} of your deepest floor opens the next.
  The list shows the first {listed} floors from the start (locked ones greyed out), then every floor you have opened.
  Any area of an open floor can be picked.
  There are {floorCount} floors.
- **Cost:** {minFeathers} to {maxFeathers} {feathers}s an entry, your choice.
  The game itself sets no daily limit.
- **Auto entry:** with the repeat box ticked, the game re-enters the same area with the same feathers {autoWait} after each run, up to {autoRuns} times ({autoRunsMany} if you had more than {autoFeathers} feathers), until your feathers run out.

## Every floor

One row per floor: its enemies (hover for the name) and how many an area holds, the boss of its fifth area, the ranges over its {areas} areas of the enemies' HP and ATK (size included), Dodge and Accuracy, what each kill drops (before boosts and the feather multiplier) and a Mineral Box's base amounts.

{floorFolds}
