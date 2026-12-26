---
title: Basic Attacks
---

# Basic Attacks

Between skills your Slayer fights with basic attacks: it walks right until an enemy is within [reach](../stats/reach-and-targets.md), then swings at it, swing after swing, for as long as an enemy is there.
There are three swings, two short ones and a long one, and each strikes once.
How fast it swings is your [Attack Speed](../stats/attack-speed.md); whether a strike lands is [Accuracy and Dodge](../stats/accuracy-and-dodge.md).

A row's times are rounded.
Click it for the exact ones and to see the swing play, with its hitbox over it and its timeline under it.
The bar below sets the attack speed and the scenario (where you fight: your reach and the enemies drawn).

{preview}

## The attack loop

1. **Walk.**
  Your Slayer walks right, checking for an enemy within reach every {step}.
2. **Swing.**
  As soon as one is there, it stops and starts a swing at it.
  Which one is random, but never the same swing twice in a row: the table shows how often each follows the last one.
  A swing that a skill cut off still counts as the last one.
3. **Strike.**
  The strike lands partway into the swing, at the same moment in all three, so the long swing only delays the next one.
  If the enemy is already dead by then, your Slayer skips the rest of the swing and walks on.
4. **Again.**
  When the swing ends, the next one starts if an enemy is still within reach; otherwise your Slayer walks on.

## What a strike does

- **It deals your [ATK](../stats/attack.md)** to the enemy it was swung at, and to no other.
  It can be a [critical hit or a Death Strike](../stats/critical-hits-and-death-strike.md).
- **It charges skills.**
  Skills that need a number of strikes count every one, even one the enemy dodges.
  Casting a skill that has an attack animation counts as a strike too.
- **Two event skills add to it:** while Heaven's Punishment is on, each strike also calls down lightning, and with Demolition your hits on a stunned enemy deal an extra hit.

## Skills and the swing

- **A skill cuts the swing off.**
  A skill with an animation can be cast at any moment of a swing, and it stops the swing where it is.
  If the strike hadn't landed yet, that swing does nothing.
- **No swings during a skill.**
  Your Slayer doesn't swing during a skill's slayer lock ([Skill Casting](../stats/skill-casting.md)).
  The moment it ends, a new swing starts from its beginning if an enemy is in reach.
- **Skills without an animation leave the swing alone:** buffs that don't play one, and the blessings, cast while you keep swinging.
- **[Familiars](../upgrades/familiars.md) freeze it.**
  While a familiar holds your Slayer for its skill, the swing stops mid-way; afterwards a new swing starts and the frozen one never strikes.
- **You don't swing during a time stop:** whatever stops time, your skill, a spirit's or a familiar's, holds your Slayer too ([Skill Casting](../stats/skill-casting.md)).
