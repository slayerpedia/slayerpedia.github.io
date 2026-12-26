---
title: Dragon Valley
opens: 308
---

{infobox}

# {name}

{description}
{name} is a weekly [guild](../general/guild.md) content.
It opens at **{opened}**, for a guild of level {guildLevel} or more with at least {guildMembers} members.
The guild's members fly to the valley's four terrains, up to {partySize} on each airship, and each airship's crew is one **party**.
For {days} the parties explore their terrain for ingredients and the Wyvern's traces and cook dishes that make everyone stronger; for the next {days} everyone fights the Wyvern.
What everyone earns is counted in **Hero's Emblems** {emblem}: they rank the parties and the guilds, and the guild's rank moves it up or down the [tiers](#tiers).

The valley runs in **seasons**, each with its own twist.
This article is how the valley works in every season; each season's zones, finds, dishes, runes and chest are in [its own article](#seasons).
Now it is **{currentSeason}**.

## How a week goes

1. **Boarding.**
  At the guild's airfield the guild master puts members on the four airships (up to {partySize} each); whoever is not placed by the end of the boarding time is put in a free seat at random.
  Your airship's crew is your party, and your terrain is fixed until the week ends.
2. **Exploration** ({days}).
  Fight in the zones of your terrain for ingredients and Exploration progress, find the Wyvern's traces, light the campfire and cook.
  Each day you also pick a [rune](#runes).
3. **Tally** ({tallyTime}).
  The parties are ranked and the Wyvern's terrain is decided: it lives where two or more of its traces were found.
4. **Raid** ({days}).
  Fight the Wyvern as often as your entries allow; every party's dishes now count for everyone.
5. **Settlement.**
  The guilds of a group are ranked, each guild's RP and tier change, and the rewards come by mail.
  The guild is then matched with guilds of a similar RP for the next week.

The times come from the game's server each week; the lengths of {days} are the game's own words.

## {searchTitle} {#exploration}

Pick a zone, a difficulty and a multiplier: an Exploration battle uses as many entries as the multiplier and gives that many times the rewards.
Each battle is one wave of enemies against the clock.
It raises the zone's **Exploration progress** (shared by the party, up to {maxProgress}) and gives ingredients and the terrain's element stones.
The progress grows with the enemies you defeat; it also counts when time runs out or you fall, but not when you leave.
A zone can hold one Wyvern's trace; the fuller its progress, the likelier a battle finds it.
One {explorationTicket} gives one more Exploration.

### Finding the Wyvern's trace {#trace}

The chance a battle finds the zone's trace, by the zone's progress ({otherTraces} had other chances):

{traceTable}

Whoever finds a trace first earns {tracePoints} Hero's Emblems.

### Difficulty

You pick the difficulty before each battle, up to the one your promotion opens.
A higher difficulty has enemies as strong as those of a later stage and adds to the progress the battle gives.

## {fireTitle} and {cookTitle} {#campfire-and-cooking}

Cooking needs the party's campfire lit, with branches found while exploring.
Each terrain's party makes the season's dishes from the ingredients it finds.
A finished dish gains a star, up to {maxStars} in each terrain.
A dish for the Exploration helps its own terrain; during the Raid the dishes of all four terrains add up, one level a star, up to {dishLevels} levels.
Each dish made earns {cookPoints} Hero's Emblems.

## Runes

On each day of Exploration you are shown {runeChoices} runes and keep one.
All {runeChoices} are of the day's grade; the guild's group decides the grades of its three days.
Within a grade, a rune with a higher weight comes up more often, and only on its own days.
The runes began in {runeSeason}.

## {huntTitle} {#raid}

A Raid battle lasts {raidTime} (dishes can add more).
It is not hurt by HP-reduction skills or damage based on its HP, nor by some spirits' skills.
Every {allyEvery} another guild member joins you, up to {allyMax}, and each adds {partyBuff} damage ({partyBuffText}; alone in your party, {soloBuffText}).
Each Raid gives Hero's Emblems by how the battle went; one {raidTicket} gives one more Raid.
It also pays gold: more the higher your best stage and the Wyvern's level, raised by all your [gold bonuses](../stats/gold-and-exp.md).

{huntTable}

### The Wyvern's attacks

Each time its HP bar is empty the Wyvern goes up a level: the bar fills again with {levelGrowth} more HP.
Its ATK grows by {attackGrowth} every second, from {growthFrom} after it appears.

It waits {attackWait} between attacks, then picks one of these, never the same twice running:

- **Scratch**: {scratches} hits, each for its ATK, but at least {scratchLeast} of your max HP.
- **Breath**: {breaths} hits, each for its ATK, but at least {breathLeast} of your max HP.
- **Roar** ({roarChance} chance): knocks you back {roarKnock} units, and the rest depends on its element.
  {fire}: your skills are blown out of their slots and come back one by one after {roarPop}.
  {water}: all your skills are frozen for {roarBan}.
  {wind}: you are thrown into the air for {roarAir} and can't use skills.
  {earth}: your skill slots are shuffled and covered with sand for {roarSand}.

Twice in a battle it stops for a powerful attack, and a warning bar appears that your damage empties.
You have {warningBar} to empty it ({windBar} against the {wind} Wyvern), and the bar is bigger the higher the Wyvern's level.
Emptying it also makes the guild's [Divine Beast](../general/guild.md#blessings) strike the Wyvern for a share of its max HP: {beastFirst} at the first attack and {beastSecond} at the second, more with the guild's level.
From {evolutionName} {ticksFrom} on, {ticks} more hits follow, {tickEvery} apart, each for {tickFirst} at the first attack and {tickSecond} at the second; from {beastBuffFrom} on, you also get an ATK buff of {beastBuff} for {beastBuffTime}.

- **Flight**, with {flightAt} left on the clock ({earthFlightAt} for the {earth} Wyvern).
  Empty the bar and it falls, stunned for {flightStun}.
  If not, it takes off: all your hits miss for {flight}, and it breathes on you {flightHits} times, each hit for its ATK but at least {flightLeast} of your max HP.
- **Grab**, with {catchAt} left.
  Empty the bar and it is stunned until the battle ends.
  If not, it grabs you: you can't use skills, and it throws you down for its ATK, a hit you can't dodge.

## Ranks and rewards

Every Hero's Emblem you earn (Exploration, cooking, the first find of a trace, runes, the Raid) is your score.
A party's score is the sum of its members', and a guild's the sum of everyone's.

### Party rank

When Exploration ends, the parties of the same terrain are ranked and the best three earn:

{partyTable}

### Guild rank

When the Raid ends, the guilds of the group are ranked by their score; the higher the rank, the more RP the guild gains.
Every member of the guild gets its rank's reward by mail:

{rankTable}

### Tiers {#tiers}

The guild's RP sets its tier, and each week the tier's reward comes by mail.
A member with no score drops a tier and gets nothing.
There is a name for a fifth tier, {missingTierName}, but no such tier.

{tierTable}

The chest and what is in it are the season's own.

### {hallOfFame}

{hallOfFameText}
Each season it also names the best guilds at its own feats (the season table below).

## Seasons

{seasonTable}
