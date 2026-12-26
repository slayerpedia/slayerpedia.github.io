---
title: Dungeon Events
opens: level
---

{infobox}

# Dungeon Events

A dungeon event (the game's **Theme Dungeon**, "{themeTitle}") runs for a limited time beside the other [events](events.md).
It opens at **{opened}**.
It has two dungeons, each paying its own currency for its own shop; tickets to enter them; a daily **Boost** that makes your stage farming richer and pays points; {buffCount} buffs bought with those points; and a pass filled by spending in the shops.
The one running now is **{currentName}**: "{story}"

## Every dungeon event {#all}

Each event names its four currencies its own way (the buffs, prices and rewards below are the same for all):

{eventTable}

## Entering {#enter}

- Each run costs {ticket}.
  {startTip}
  With more than one ticket you pick a **multiplier**: {multiplierList}, each needing that many tickets.
  It spends that many tickets and multiplies the run's pay.
  ("{multiplierTip}")
- Tickets are only spent when a run pays; a lost run of {dungeonAName} costs nothing.
  There is no daily limit beyond your tickets.
- Tickets come from the free box ({freeBox}), the paid packages, and bonus mail.

## The two dungeons {#dungeons}

### {dungeonAName}: waves {#dungeon-a}

{waveCount} waves of {waveMonsters} monsters, in {waveTime}.
Their HP and ATK follow your progress: {waveShare} of the HP and ATK of the stage you have reached.
The next ones walk in while you are still fighting.
Kill the last one to win {waveReward} × the multiplier; time out or fall and you get nothing (and keep your tickets).

### {dungeonBName}: the boss {#dungeon-b}

A boss that can't be killed: it starts with {bossHp} HP, and each time you empty its HP it goes up a level with ×{bossHpFactor} the HP (level L has {bossHp} × {bossHpFactor} to the power of L − 1).
Its ATK starts at {bossAtk} and grows ×{bossAtkFactor} every second, from {bossGrowthStart} after it appears.
After {bossTime} (or when you fall) it pays {bossCurrency}: ({bossBasePay} + {bossLevelPay} × the levels it went up) × the multiplier.
Bonuses to boss damage don't work on it.

Each event's boss has its own trick ([which one](#all)):

- **Puts you to sleep:** after {sleepSkills} of your attack skills, its next attack puts you to sleep for {sleepTime}.
  You can't use skills, but they cool down {sleepCooldown} times as fast.
  Buff and support skills don't count toward the {sleepSkills}.
- **Steals:** a few times in the fight it takes {stolen} {bossCurrencyName} from your pay, {stolenMost} at most.
- **Shoots at you:** after every {shotHits} normal attacks it fires shots that chase you, {shotsFirst} at first and {shotsMore} more each time.

## {boostName} and points {#boost}

Once a day you can start the Boost for free: for {boostTime} the monsters in your stage farm turn into the event's monsters, and each one drops {boostMultiplier} times its gold and EXP.
Once started it can't be cancelled.
When it ends, claim {boostPoints}, more with the {pointBuffName} buff.

## Buffs {#buffs}

Points buy levels of {buffCount} buffs.
Level n costs {firstLevelCost} × n points ({levelCosts}); every level adds the same amount.
The buffs work everywhere, not only in the dungeons, and last until {buffTime} after the event ends ("{buffTip}").
All {buffCount} at their top level cost {allCost}.

{buffTable}

## {passTitle} {#pass}

Its points are the {moneyAName} and {moneyBName} you spend in the shops.
Each level has three rewards: {freePass} (free), {standardPass} and {premiumPass} (each a purchase).

{passTable}

## Shops {#shops}

Each dungeon's currency has its own shop while the event runs.
"At once" is how many one purchase can take.
What you spend here fills the pass.

### {shopATitle}

{shopATable}

### {shopBTitle}

{shopBTable}
