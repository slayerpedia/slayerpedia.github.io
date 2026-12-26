---
title: Familiars
opens: 307
---

{infobox}

# {name}

Familiars open at **{opened}**.
You summon them, combine them into higher stars, train their proficiency, offer their stars at the {altarName}, and bind them with contracts.
Spare familiars work in the {sanctuaryName} for {marbleName}.

## The Prime Familiar {#prime-familiar}

You equip three familiars, one of each type, and they join into one **Prime Familiar**:

- the **{weaponType}** decides how far it reaches and how hard it hits;
- the **{attributeType}** decides its element and multiplies its damage;
- the **{battleType}** decides how it attacks: one strike, a hit every second, hits at random spots, or a held charge.

Each hit deals:

- the {weaponType}'s **ATK %** of your damage,
- times the {attributeType}'s **multiplier**,
- times your **Familiar DMG** bonuses (from {proficiencyName}),
- times **{perLevel} % more per [Skill Proficiency](skills.md) level**.

Your Slayer DMG bonuses don't count for it.
In preset battles only the first two apply.

{starTable}

The {altarName} adds up to **+{altarSkill} %** skill damage on top ([below](#altar)).

### How it attacks

The {battleType}s' attacks at {topStar}: click a row to open its timing.
How many hits each makes, and how long it lasts, at every star is the [Familiar Skills](../skills/familiar-skills.md) page.

{timingTable}

## {summonName} {#summon}

Summons cost {summonPrices}.
Each summon rolls the familiar's star:

{summonTable}

**Summon pity.**
Every {summonGauge} summons fill the summon gauge, and a full gauge gives a {summonPityStar} familiar: {summonPityRate} a summon, slightly more than the {summonBetter} chance of a {summonPityStar} or better from the summons themselves.

## {combineName} {#combine}

Combining tries to raise one familiar by a star, using up other familiars as materials:

- Materials must have the **same star rating and type** as the familiar you're raising.
- Each material adds to the success chance.
  A copy of the **same familiar adds double**.
- You can use up to **{maxMaterials} materials**, and the chance can't go past 100 %.
- You need at least **{minChance}** to try.
- On success the familiar gains a star.
  On failure the materials are lost and the familiar keeps its star.
- From {firstMarbleStar} up, a combine also costs {marble}.
  You pay for the chance you take: a {minChance} try costs a quarter of a 100 % one.
- {noCombine} familiars can't be combined further and can't be used as materials.

{combineTable}

**Low-chance tries don't save anything.**
Both the materials and the {marbleName} cost grow with the chance, so one success costs the same on average whether you make many small tries or one at 100 %.

**Combine pity.**
Combining fills a bonus gauge.
At {combineGauge} it gives a {combinePityStar} familiar of your choice.
The game's help says: “{gaugeHelp}”

High-star combines also give [proficiency](#proficiency) points, even when they fail:

{masteryGainTable}

## {proficiencyName} {#proficiency}

Each type of familiar has its own proficiency, from level 0 to {topProficiency}.
The ATK and HP bonuses of all three types count together, but only while you have a familiar of each type equipped.
The bonuses only add up; nothing resets.

{proficiencyTable}

{pointsIntro} to reach a level:

{pointsTable}

## {altarName} {#altar}

The altar counts the stars of your **{altarCount} highest-star familiars** (at most {altarMax}).
Each total of stars it reaches gives an Owned Bonus; the bonuses add up.

{altarTable}

## {contractName} {#contract}

A contract lights Soul Flames on a familiar.
Light all **{maxSpark}** to unlock its full power.
Each time, two random contracts are offered and you pick one.
A contract gives a few flames, with a chance to multiply them.

{contractIntro}.
Each one costs a copy of the familiar itself, a weapon or an accessory, and {essence}.

{contractTable}

**The best contract.**
Contract {bestContract} always hits, and lights all {maxSpark} flames in one go.

### Contract skills

Each familiar's contract gives it a skill of its own:

{contractSkillTable}

### Changing the offer

If you don't like the two contracts offered, you can swap them for new ones using {dice}.
Each swap that day costs more, and the count resets daily:

{rerollTable}

## {sanctuaryName} {#sanctuary}

Each sanctuary opens with a promotion and holds one familiar, which makes {marble} over time.
A higher-star familiar makes more, the sanctuary's **bonus familiar** makes {bonusPercent} % more, and the {altarName} raises the rate further.
It holds one day's worth: collect at least once a day.

{sanctuaryTable}

How much a familiar makes by its star (the "star points" above):

{pointsByStarTable}

**Awakened sanctuaries.**
Once your {altarName} counts **{awakenAltarStars} stars**, a sanctuary can awaken if its bonus familiar is {awakenFromStar} or higher.
It then makes {essence}, which pays for [contracts](#contract), instead of marbles.
While awakened, its familiar can't be swapped.

## {secretName} {#tradepost}

The Soul Tradepost opens once you have all {keyCount} keys.
Each key is earned by reaching a goal:

{gateTable}

## Looks by star

There are {familiarCount} familiars, {perType} of each type, each with a star rating from 0 to {topStarNumber}.
A familiar's look changes as its star rating grows:

{lookTable}
