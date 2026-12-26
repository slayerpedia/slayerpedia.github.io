---
title: Dimensional Rift
opens: 105
---

{infobox}

# {name}

The {name} opens at **{opened}**.
It is a weekly ranking battle against one giant boss: the {bossCount} bosses {bossList} take turns, one per week.
The boss has endless bars of HP; you have {time}, and every bar you clear gives back {charge}.
How far you get is your score, and the week's best scores are ranked against every other player for rewards.
You get {free} free entries a day and can enter again with {feather}.

## How it works

- **Time.**
  The fight starts with **{time}**.
  Every HP bar you clear gives back **{charge}**, up to {chargeBars} bars ({chargeMost}) for one hit, and the clock never goes above {time}.
  The fight ends when the time runs out or you fall; the score counts either way.
- **HP bars.**
  The boss's level is the bar you are on.
  The first bar has {firstBarHp} HP, and each next one has ×{growth} the one before (for some bosses the first few are equal).
  Damage past a bar spills into the next ones in the same hit.
- **Score.**
  Your score is **the bar you reached × {scoreLine}**, plus how much of that bar you emptied, in ten-thousandths: a fight that ends with bar 37 half empty scores {scoreExample}.
- **Elements.**
  What your elements count against changes during the fight, in each boss's own way ([below](#the-bosses)); the usual element rules apply, as in the [Training Cave](training-cave.md).
- **Its ATK grows** by {atkGrowth} every second, from {growthStart} after it appears, so long fights hurt.
- **Difficulty** raises the boss's ATK and adds a bonus to your score ([below](#difficulty)).
- **Help from elsewhere:** some companion passives and [beast](../upgrades/beast.md) skills work only here.

The boss's HP by bar (every boss starts at the same HP; the score is the one for reaching the bar):

{barTable}

## The bosses

Each has four skills, one of each element, and an article of its own.

{bossGallery}

- **[{boss0Name}](dimensional-rift-destructionist.md)** changes element at random every few seconds.
- **[{boss1Name}](dimensional-rift-devouritionist.md)** has no element, but raises elemental shields for you to break.
- **[{boss2Name}](dimensional-rift-origin-of-chaos.md)** changes element with the weather.

## Which boss, when

The boss changes every **Monday at {changeHour}** and the {bossCount} take turns in a fixed order ({bossOrder} → …).
The game's schedule starts with the turn that began {scheduleStart}; until {joinedStart} only {firstBoss} and {secondBoss} alternated, {firstTurn} each; {joinedBoss} joined then, and since {weeklyStart} every turn lasts a week.
The schedule is set up to {scheduleEnd}.

{weekTable}

## Difficulty

Pick a difficulty before entering.
Each needs a [promotion](../upgrades/promotions.md); a harder one makes the boss hit harder and adds its bonus to the score.
There are {difficultyCount} difficulties.

{difficultyTable}

## Entering

- **Opens** at {opened}.
- **Free entries:** {free} a day, reset with the day.
- **{feather}:** once the free entries are used, each further entry costs {featherName}.
  One fight can spend {featherChoices}: the game says the reward is multiplied by the feathers used.
  You can hold at most {featherCap}; the shop sells them only while you are below that.
- **Tallying:** from Sunday to Monday the week's ranking is tallied.
  You cannot enter then, and records made then do not count.

## Rankings and rewards

- **Each fight** gives {cube}; the amount is decided by the game's server and shown at the end.
  A new best score is marked "{bestScore}".
- **The ranking** lists the top {topRankers} players of the week by score, with your own rank (or top %) and how it moved; the previous week's ranking can be looked up too.
- **Rank rewards** come by mail after the tally, by rank for the top places and by top % below ("{rankMail}", "{percentMail}").
  What they hold is set by the server.

Not the same as {seasonTitle}, a separate seasonal league against rift monsters with tiers and its own [shop](../events/events.md#dimension-stone-shop).
