---
title: Attack Speed
---

# Attack Speed

{speedName} sets how fast your Slayer swings.
Each swing is one [basic attack](../skills/basic-attacks.md), so it sets how often your basic attacks land, and most skills' animations play faster with it too.
It is shown as "+%": every source adds its percentage to one sum.

## The formula

{formula}

- Attack speed is how fast your swing plays: with no bonus {noBonus}, {noBonus} × the swing animation's own speed.
  There is no cap on the sum: two different bonuses add up, and the same bonus cast again only refreshes itself.
- In [Skill Mastery](../upgrades/skill-mastery.md) fixed-stat trials the relic is ignored and the {base} becomes {presetBase}.

## From attack speed to swings

The game moves your Slayer in fixed steps of {step}, and a swing always lasts a whole number of steps.
So attack speed works in stairs: a swing gets one step shorter only when attack speed passes the next threshold (every one is listed below: a row holds from its bonus up to the next row's).
Your Slayer has two short swings and one long one; the long one comes about {longShare} of the time.
The hit lands partway into each swing.

{swingTable}

Hits per second count only basic attacks, on average.
The fastest a swing can be is two steps, which caps basic attacks at {maxHits} hits a second: a bonus above +{capBonus} % adds nothing more to them.
A skill cast cuts the swing it interrupts, and the next swing starts from the beginning ([Basic Attacks](../skills/basic-attacks.md)).

## Where it comes from

### The relic

{relicLine}
It is the only lasting source: everything else lasts while a skill, a battle or a buff does.

### Skills

Skills that raise {speedName}, at skill level 1 and per level after:

{skillTable}

### Familiars, guild and Dragon Valley

{otherTable}

## Slows

Some battles and bosses slow your swing: your attack speed is multiplied by the slow.
Slows don't stack: the newest replaces the one before, and when it ends every slow ends.

{slowTable}

## Enemies

An enemy's attack speed works differently: it is the time it waits between attacks, in seconds, before its attack animation plays.
Ordinary stage enemies don't attack at all.
The wait by scenario:

{enemyTable}
