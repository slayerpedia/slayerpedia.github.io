---
title: Spirits
opens: 202
---

{infobox}

# Spirits

There are {spiritCount} spirits, {perElement} for each of the {elementCount} elements, plus the karma spirits {karmaNames} (see [Karma](karma.md)).
A spirit climbs through {rankCount} ranks: up to {legendary} by evolving, then {awakenings} awakenings at each of {legendary}, {mythic} and {immortal}, ending at {ancient}.
Each rank raises its level cap and its bonuses.

## What spirits give

Every spirit has {abilityCount} bonuses, its **Companion Effect**.
Only spirits in your equip slots count, in the preset you are using.
A spirit gives its first bonus at any grade, its second from {secondFrom}, its third from {thirdFrom} and all {abilityCount} from {fourthFrom}.
The number after each bonus is its base; what you get grows with the spirit's level and rank (see [Level](#level)).

Spirits of {skillFrom} and higher also have a skill with {skillLevels} levels; a value in brackets is listed for each level.
The spirit in your first slot is your **partner**: its skill is ×{partner}.
A skill's level belongs to the spirit, so every copy you own shares it.

{spiritTable}

### Companion boosts

Each of your companions has a passive that raises the Companion Effect of one element's spirits: see [Companions](companions.md).

### Skills that stop time {#stops}

{timedCount} spirit skills stop game time for {stopTime} when they fire.
Each first waits until none of your skills is playing, and their cooldowns count game time, so they pause during any time stop.
The other spirit skills don't stop time.

{timingTable}

**{timeFreezeName}** stops only the battle timer, for the seconds its skill level gives (×{partner} in the partner slot): enemies, skills, cooldowns and familiars all keep going ([Skill Casting](../stats/skill-casting.md)).

{limitBox}

### Where the skills work {#where}

- Every skill's count starts over with each battle and with each round of a stage.
- **Stage farming:** {salaName}'s and {arkName}'s skills never run while you farm a stage, nor does {noahName}'s, which needs a battle timer.
  {herhName}'s does, and so does {loarName}'s, though its bonus needs a boss.
- **By enemy:** {mumName}, {kartName} and {zappyName} work on normal monsters, {loarName} and {salaName} on bosses, and {radonName} on both.
  None of them does anything to a special boss: the ones in the [Dimensional Rift](../combat/dimensional-rift.md), the [Shelter of Sleeping Flame](../combat/shelter-of-sleeping-flame.md), the [Training Diary](../combat/training-diary.md) and a [dungeon event](../events/dungeon-events.md#dungeon-b).

## Getting spirits

Spirits come from **Summon Spirit**, paid with {ticket} or {diamond}.

{rateTable}

Summons never give {mythic} or higher; those come only from awakening.

{summonCostTable}

**Summon gauge.**
Every {gauge} summons fill a gauge.
When it is full you pick one {epic} spirit from the ones offered.

**{scrollName}** ({scrollGrades}): each gives one spirit of its grade, and every one of the {spiritCount} spirits has the same chance, {scrollChance}:
{scrollSpirits}.

{scrollPosted}

## Growing a spirit

### Level {#level}

Each level costs {cube} and {mana}.
Each rank has a level cap.
The bonus columns show a base-{base} bonus at that cap (other bases scale with it: {otherBase} gives about {otherMore} more); ATK and HP grow much faster than Gold and EXP.

{rankTable}

### Evolve ({common} to {legendary})

Combine a spirit with {evolveCopies} copies of the same spirit to raise its grade by one.
This is how {common}, {great}, {rare} and {epic} spirits climb.

### Awaken ({legendary} and up)

From {legendary} on, a spirit climbs by awakening.
Each grade has {awakenings} awakenings, and the last one raises the grade.
Every material must be a {legendary} spirit that has never been awakened, and never a karma spirit.
A Melon of the right element can stand in for "the same element".

{awakenTable}

**You must own enough high spirits.**
To awaken a {mythic} spirit you must own at least {ownedToAwaken} spirits of {mythic} or higher.
To awaken an {immortal} spirit you must own {ownedToAwaken} of {immortal} or higher.
Karma spirits don't count.

### {karmaNames}

The karma spirits don't evolve: they awaken through every grade, each step by its own rule.
Their bonuses have twice a normal spirit's base.

{karmaGrowTable}

### Skill level

Skills level up with {legendary} spirits as material.
{karmaNames} take any {legendary} spirit.

{skillUpTable}

## Slots, presets and storage

{slotTable}

Equipped spirits are saved per preset, and only the preset you are using counts.

### Storage

Storage starts at {storageStart} spirits and can be expanded to {storageEnd}, {storageStep} at a time, for {storageTotal} in all.

{storageTable}

## Other spirit content

### {forestName}

The mode that rewards {mana}, the crystals spirits level with.
Clearing its difficulties also opens the [Fountain](#fountain)'s awakening crystals.
All of it is in the [{forestName}](../combat/forest-of-circulation.md) article.

### Exchange and Melons

Exchange turns {legendary} spirits into **Melons**, material-only spirits that can't be leveled or equipped.
Pick an element for {exchangePick} materials, or get a random one (never the material's own element) for {exchangeRandom}.

{melonCards}

## {fountainIcon}{fountainName} {#fountain}

The Fountain, in the Spirits menu, opens at **stage {fountainStage}**.
It has two parts: the [level sync](#level-sync), {syncSlotCount} slots where spirits you never level borrow the level of your best ones, and the [awakening](#fountain-awakening) {fountainCrystals}, which raises every spirit's level cap and Companion Effect.
Only the {spiritCount} element spirits take part, never Melons or the karma spirits.

### Level sync {#level-sync}

Your **{higher} best spirits** become the **Higher Spirits**: the highest level first (then the highest grade, then the most awakenings), one of each spirit.
A spirit you put in a Fountain slot plays at the **lowest level among the Higher Spirits**, for its Companion Effect too, even past its own grade's level cap.

- Putting a spirit in a slot sets its own level to 0 and gives back the {cube} and {mana} spent on it.
- A slotted spirit can't be levelled or used as material; take it out first.
- A spirit in a slot is never a Higher Spirit, and neither is another copy of it, so the next best spirit moves up.
  With {higher} Higher Spirits and {syncSlotCount} slots, all {spiritCount} spirits fit.
- When you own a spirit better than your lowest Higher Spirit (a higher grade, or the same grade with more awakenings), that Higher Spirit can be reset: its level goes to 0 and what was spent on it comes back.

Each slot opens by itself at its stage, or earlier for {emerald} (only the next slot can be bought):

{syncSlotTable}

### Awakening {#fountain-awakening}

Opens once you own {mythicOwned} spirits of {mythic} grade or higher (copies count).
It has {stageCount} stages of {crystalCount} crystals.
Each crystal needs a [{forestName}](../combat/forest-of-circulation.md) difficulty cleared: {perCrystal} more for each crystal, so a stage covers {perStage} difficulties and the last crystal needs {lastDifficulty}.

Breaking a crystal lets you pick one of three random offers.
Each puts points on your Companion Effect lines: the {lineCount} lines are the {firstOrdinal} to {lastOrdinal} Companion Effect of every spirit (not a stat: one spirit's {firstOrdinal} is ATK, another's HP).
An offer fills {pickLines} lines, the fewer lines the more points each (the ×1, ×2, ×4 below), each amount give or take {spread} %.
In every stage a line has {lineLevels} levels; the points a level needs grow each stage.
The {crystalCount}th crystal fills every line to the top and moves you to the next stage, with a reward.

What a stage gives: each level of a line adds the stage's step to that Companion Effect of all your spirits, and a finished stage raises every spirit's level cap:

{stageTable}

With every stage done, each Companion Effect of every spirit is **+{totalBonus} %** and every spirit's level cap **+{totalLevels}**.
A line's points past its stage's top don't count.

- **Skip** appears from stage {skipStage} once your {forestName} best covers the whole stage (and not on the last crystal).
- **Reset** takes back the current stage's points to spend again, for {resetCost}; it appears once a crystal of the stage is broken.

## Looks by grade

Each spirit has its own look for each of its {gradeCount} grades, awakenings included:

{lookTable}

A spirit idles when you stand still and walks when you walk.
Shown on {showName}, {topGrade}:

{motionTable}

- Only {attackFrom} and up have attack frames, and the attack animation is almost never seen: a spirit that follows you can only idle or walk, and shows its idle when it uses its skill.
- When several spirits appear at once, each idles at a random slower speed for a moment, so they don't bob in step.
