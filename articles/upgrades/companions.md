---
title: Companions
opens: stage
---

{infobox}

# {name}

{name} are the {companionCount} heroes who follow your Slayer.
Each one joins you when you beat an early stage's boss, and grows through {topAdvancement} Advancements, each won in a one-on-one **{vsName}** fight against the companion itself.
They don't fight beside you: what they give is their passives, their element's damage, their Promotion Options and their equipment.

## The companions {#the-companions}

Each companion has an article with its passives, its looks and its fights.
They join at Advancement 1, when you clear the stage's boss, and there is no other way to get them.

{companionTable}

## What companions give

- **Passives:** {passivesEach} each, opened by advancing and levelled with {emerald} and the companion's element stone.
- **Element damage:** each companion raises its element's damage.
- **{optionsName}:** {slots} rolled bonus slots each, like your own Promotion Options.
- **{equipmentName}:** a weapon that gives **{weaponGives}** and a class that gives **{classGives}**.
- **{bondName}:** companions and your Slayer lend each other bonus passive levels.

### Passives {#passives}

Each passive opens at an Advancement of its companion, and its effect grows by the same amount every level (the element damage passive of each grows faster at higher levels).
The next level costs {emerald} and the companion's element stone, each a set amount times the passive's current level, counted up to level {costCap} (the stones of the first {uncappedCount} passives keep growing past it).
Bonds can push a passive past its max level.
What each one does and costs is in its companion's article; these are all of them, by the Advancement they open at:

{passiveTable}

The element passives raise the Companion Effect of [spirits](spirits.md) of that element; {hymnName} raises the [Forest of Circulation](../combat/forest-of-circulation.md)'s Mana Crystals; the engraving passives raise the completion bonus of [Soul Weapon Engraving](soul-weapon-engraving.md); the last but one of each works only in the [Dimensional Rift](../combat/dimensional-rift.md).

### Element damage and companion level {#element-damage}

Every {pointsPerLevel} passive level-ups raise the companion's own level by 1 (every {pointsLate} from level {lateFrom}).
The companion then gives its element's damage ({elementExample} for {firstName}, and so on) equal to its **level × its Advancement's factor** (it rises with every Advancement, [won in {vsName} fights](#vs-fights)):

{factorTable}

### {optionsName} {#promotion-options}

Each companion has {slots} bonus slots; slot n opens at Advancement n.
Each slot rolls one of {typeCount} bonuses (each as likely) at a rank, and the bonus is added to your Slayer's.
A slot's value is multiplied as its companion advances: by ×{firstFactor} once the companion is {tab} Advancements past the slot's own, and by more every {tab} Advancements after ({factorList}), so every slot reaches ×{bestFactor} at Advancement {topAdvancement}.

{optionTable}

Rolling the slots again costs {resetCost}, +{resetPerProtect} for each slot you lock.
A **perfect change** costs {perfectCost} and sets every open slot to the top rank of one bonus: {perfectList}.

### {equipmentName} {#equipment}

Each companion has a weapon and a class of its own.
The weapon gives **{weaponGives}** and the class **{classGives}**: a percentage of your Slayer's ATK and HP, added up over all {companionCount} companions' equipment.
Both open for every companion once all {companionCount} have reached Advancement {equipmentOpens}.
A level costs {cube} and the companion's element stone; the max level is {baseMaxLevel}, +{perAwakening} for each awakening, and awakening multiplies the value.
An awakening needs the companion's Advancement and the item's level shown, and the items shown (the stones are the companion's own).

{awakeningTable}

### {bondName} {#bond}

From then on each companion can also be bonded with partners, each partner bonding through its weapon and through its class (two bonds per partner).
Each bond picks one of the companion's passives (a passive once) and gives it bonus levels: the **Bond levels** column above, by the partner's awakening of that item.
Your Slayer is a partner of every companion and can boost any of its {slayerSlots} passives; each companion also has {partnerCount} companion partners, each for {partnerSlots} passives, shown in the companion's own article.

Your Slayer counts as awakened by its looks: its weapon by every {weaponPer} [weapon awakenings](weapons.md) (up to {maxTier}); its class 1 for owning {classOwnedFirst}, 2 for owning {classOwnedSecond}, and {awakenTiers} at {classOwnedSecond}'s awakening {awakenAt} ([Class](class.md)).

## {vsName} fights {#vs-fights}

A companion advances one Advancement at a time by beating itself in its next Advancement's look, in a timed boss fight.
Each win gives the new Advancement and a one-time reward.
The fights come in tabs of {tab} Advancements: a tab opens only once **all {companionCount}** companions have reached the Advancement before it (Advancements {secondTabFrom}–{secondTabTo} need every companion at Advancement {tab}, and so on).
The rules harden with the Advancement fought for; your same-element skills are the equipped skills of the companion's element:

- Advancements 1–{beforeSkills}: {shortTime}, and you can't use same-element skills;
- from Advancement {skillsFrom}: {time}, the companion uses skills (stronger from Advancement {skillUpFrom}), and each same-element skill adds {hpPerSkill} % to its HP (an extra bar);
- from Advancement {timeFrom}: each same-element skill also takes {timePerSkill} off;
- from Advancement {mpFrom}: each one (up to {mpMaxSkills}) also takes {mpPerSkill} % off your max mana.

From Advancement {skillUpFrom} on, each companion also does something of its own:

- **{ellie}** waits {ellieFaster} less between attacks once the last HP bar is below {ellieBelow}.
- **{zeke}** hits for ×{zekeTimes} with every {zekeEvery}th attack.
- **{miho}** overheats once the last HP bar is below {mihoBelow}: you lose {mihoDamage} of your max HP every {mihoTick} until the fight ends.
- **{luna}** throws {lunaBalls} balls in place of {lunaBefore}, each for {lunaDamage} of your max HP.

A companion wears the look of its Advancement unless you pick another: event outfits are in [Skins](../general/skins.md#companion-looks).
Every fight, with the look it gives, the enemy's stats and the first win's reward, is in the companion's own article.
Advancing also opens the chapters of the companions' [side stories](../combat/story.md#side-stories).
