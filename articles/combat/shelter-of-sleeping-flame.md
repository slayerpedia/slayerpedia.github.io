---
title: Shelter of Sleeping Flame
opens: 104
---

{infobox}

# {name}

The {name} opens at **{opened}**, together with [Latent Power](../upgrades/latent-power.md).
In it you fight the **{dragonName}** for {time}: every one of its HP bars you break gives {power}, the currency that opens Latent Power's slots.
From **{sparkOpened}** you can spend the same entries on the **Dragon Spark fight** instead: the same dragon at a difficulty you pick, beaten within {time} for {spark}, the currency of {awakenName}.
Both share **{entries} entries a day**.

{gameNote}

## How it works

- **One dragon, {bars} HP bars.**
  Its first bar has {firstBar} HP and every next bar {growth} % more.
  Damage left over when a bar breaks goes on into the next, so one big hit can break several.
  Breaking all {bars} takes about {totalDamage} damage.
- **{time}, nothing lost.**
  When the time runs out, or you fall or leave, the run ends and you get the {powerName} for every bar you broke.
- **The dragon fights back.**
  Its ATK starts at {atk} and is multiplied by {atkMult} before every attack, so a long fight gets dangerous fast.
  Its fire breath hits {fireHits} times, each for 1/{fire} of the HP you had when it began.
  {chance} % of its attacks are special: it charges for {charge}, then hits and knocks you back {specialKnock} units.
  One of its attacks takes it into the air: all your hits miss for {airTime}.
  It has {dodge} Dodge and {accuracy} Accuracy, and no element.
  Your reach in the fight is {reach}.
- {dragonRules}
  Effects that take a share of a boss's current HP do nothing to it.

### {power}

Each entry gives one {powerName} per bar broken, and more the higher your best stage: above stage {fromStage}, each bar gives another {sharePercent} % of a {powerName} for every 100 stages.
So per entry: **bars × (1 + {sharePerStage} × (best stage − {fromStage}))**, rounded.
The {treeName}'s "{treeLeaf}" adds its share on top.
Spending several entries on one run multiplies the reward by the entries spent.
Before the tree:

{barTable}

### Defeating the dragon

Break all {bars} bars in one run and the dragon falls.
The next time you open the {name}, its story plays instead of a fight, and then:

- you get the **{costumeName}** outfit;
- every value of every [Latent Power](../upgrades/latent-power.md) slot is set for good (the game shows {slotValue} in each while it waits for the server's values), and Latent Power's open and reset buttons are gone;
- the {name} closes: the same entries now only go to the Dragon Spark fight;
- the first player to do it is announced: "{clearNotice}"

## The Dragon Spark fight

Opens at **{sparkOpened}**.

- **Pick a difficulty** from 1 up to one above the best you have cleared (there are {fightCount}).
- **{sparkBars} bars, {time}.**
  The dragon's HP is split into {sparkBars} equal bars; break them all in time to clear.
  Its ATK is the difficulty's, multiplied by {atkMult} before every attack, and it fights as the {name}'s dragon does.
- **Reward:** the difficulty's {sparkName} for a clear.
  During the fight the screen counts them up as bars break (the reward × bars broken ÷ {sparkBars}).
  {sparkReward}
  Only a clear raises your best.
- The {starTitle}'s "{starLeaf}" raises the sparks.

From difficulty {firstDifficulty} to {lastDifficulty} the dragon's HP grows about ×{hpStep} a step and the sparks about ×{sparkStep}: from {firstSparks} to {lastSparks}.

{fightTable}

## Entering

- **Opens** at {opened}; the choice of the Dragon Spark fight at {sparkOpened}.
- **Entries:** {entries} a day, shared by both fights ({sharedNote}).
  They reset with the day.
- **Several at once:** one run can spend 1, 2 or {entries} of the day's entries, up to what is left, for that many times the reward.
  In the Dragon Spark fight only at a difficulty you have already cleared; a new difficulty takes one entry.
- There is no sweep: every run is fought.

## Looks

Both fights take place in the same volcanic land (pictured at the right).
The dragon is drawn from separate parts (head, body, claws and wings) that move on their own, so there is no single picture of it; its head and a wing are shown.
The dragon of the Dragon Spark fight is a glowing red version.
Defeating the {name}'s dragon gives an outfit, and its story shows the dragon in human form:

{looks}
