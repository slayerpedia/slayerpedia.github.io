---
title: Spacetime Fracture
opens: promotion 4
---

{infobox}

# {name}

**{name}** is a raid all players fight together.
First come four **{commanderTitle}s**, then the **{lordTitle}**.
You enter it through the [Square](../general/square.md), from **{opened}** and Slayer level {slayerLevel}.

## How it works

1. **The {commanderTitle}s.**
   Everyone wears down the same four HP bars.
   You get one scored battle a day, against the one you pick.
2. **The Legion.**
   Once the Lord's ritual begins the Commanders are gone, and you fight his army for {shardName}s.
3. **The {lordTitle}.**
   Then he comes himself, and you fight him for more {shardName}s until the rift is sealed.

You can fight the Legion or the Lord {lordTries} times a day.
Tries come back at midnight (UTC), and for the first {tally} after it you can't enter.

## The Commanders

The four now are {commanders}.
Each has {commanderHp} HP shared by all players, and the score of every battle comes off it.

- **Winning** lets you register the score, which uses up the day's battle.
  You can also leave it and fight again for a better one.
- **Losing** scores nothing and doesn't use up the battle.
- **Challenge mode** lets you keep fighting after that, for no score and no rewards.

Each is also the boss of a promotion mission, whose article shows how it fights there.
These are its stats in a battle at difficulty 1.

{enemyTable}

**{hostName}** comes after {helperCount} helpers: once {helpersLeft} or fewer are left, or with {helpersTime} left on the clock.
He has one HP bar, each with the HP above, for every helper still standing, so clear them first.

### Score

**Score = the difficulty's base score + the Nightmare stage's bonus + {timeFactor} × the seconds left**

The most you can score is {topScore}: the highest difficulty with every penalty, won with all {timeLimit} left.

### Difficulty {#difficulty}

Each difficulty opens when you have cleared its stage.
It multiplies the Commander's HP and ATK.

{difficultyFold}

### {nightmareName}

You can add penalties for a higher score.
Stage n brings penalties 1 to n together, and all their bonuses.

{nightmareTable}

### Commander rewards

Every {tierStep} of HP the players take off a Commander gives a reward.
Halfway down it is his **Otherworldly Power**, at the end a **{sparkName}**.

{tierTable}

### Otherworldly Powers and {sparkName}

You pick one of the powers you have claimed for each battle with the Lord:

{powers}

A **{sparkName}** needs no picking.
Each one makes you deal {sparkPercent} more damage to the Lord and his Legion, so all {commanderCount} make it ×{sparkTotal}.

## The {lordTitle}

With two or three tries left you can spend several on one battle, up to all {lordTries}.
Its {shardName}s then count that many times.
A battle counts even if you fall or the time runs out; only leaving it gives nothing.

### {legionTitle}: the Legion

You fight {legionCount} enemies in {legionTime}, at a difficulty you pick [as for the Commanders](#difficulty).

- **Up to {legionLine} enemies** your score is a share of the difficulty's base score × {legionMultiplier}: kill half of the {legionLine} for half of it.
- **Every enemy after that** adds {legionPerEnemy}.
- **Each second left** adds {timeFactor}, even if you fall.

All of them stand in one line from the start, in this order:

{legionTable}

Their skills go through your slots in order, from the first to the last and around again.

Their HP is {legionHp} × the difficulty's HP × the number in the table, and their ATK {legionAtk} × the difficulty's ATK.

### {lordName} {#lord}

{lordPicture}

You fight him for {lordTime}, and he can't be killed.
He starts with {lordHp} HP, and each time you empty it he goes up a level, with ×{lordHpFactor} HP.
Your score is {lordMultiplier} × the levels he went up, and the part you took off his current bar counts too.

He has no normal attack, only three skills.
Each of their hits also deals his full ATK.

- **Blood Absorb**: he tears blood stones out of you, {absorbStones} at full HP and fewer the less HP you have, but never under {absorbLeast}.
  You lose {absorbDamage} of your max HP for each stone and are knocked back.
  **Every stone that reaches him heals him {absorbHeal} of his max HP**, but the levels you have won stay.
- **Blood Shot**: he fires every stone he holds, each for {shotDamage} of your max HP.
- **Blood Prison**: for about {prisonTime} your skills are locked and he can't be hit, while the clock runs on.
  It ends with a hit for {prisonDamage} of your max HP and gives him {prisonStones} stones, which don't heal him.

He always uses them in the same order, about {lordWait} apart: absorb and shot {absorbTimes} times, prison, shot, and from the start again.

- **His ATK grows** by {lordGrowth} every second, from {growthStart} after he appears.
- **Stuns and freezes** last {lordControl} on him at most.
- **{curseName}**: in the last {curseTime} you deal {cursePercent} more damage to him for every 1 % of HP you are missing.
  His own damage stays the same.
  The curse works on the Legion too.

### {shardName}s {#shards}

Your score in these battles is the number of {shardName}s you bring back.
The rewards go by what all players have collected together:

{lordTable}

When the rift is sealed, the reward is {defense}.

## Missions

These run for the whole event.
{totalScoreName} is the sum of the scores you registered.

{missionTable}

## Rankings

Each Commander and the Lord has two rankings: the sum of your scores, and your best one.
Your entry shows a flag, and once picked it can't be changed.

## {boxName}

The box comes from the missions and from sealing the rift.
It holds one of these:

{boxTable}
