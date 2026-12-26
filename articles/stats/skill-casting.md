---
title: Skill Casting
---

# Skill Casting

You cast skills by hand or let auto-cast do it.
Most skills lock the others for a moment, so they go off one at a time.
Each skill's own timing (its locks, animation, hits, cooldown and buff) is on the Skills pages, one per element: [Fire](../skills/fire-skills.md), [Water](../skills/water-skills.md), [Wind](../skills/wind-skills.md), [Earth](../skills/earth-skills.md) and [Immortal](../skills/immortal-skills.md).

## The locks

A skill that moves your Slayer has two locks, which start at the cast:

- **Skill lock:** no other skill can be cast.
  A press during it does nothing and isn't saved for later; auto-cast keeps trying.
- **Slayer lock:** your Slayer can't move or swing.
  It ends {lockGap} before the skill lock, or together with it.
  Only Full Moon differs: its charge keeps your other skills locked while your Slayer fights on.

A lock can end before the animation does: the rest of the animation is then cut off.
Buffs that don't move your Slayer lock nothing, but most still wait for another skill's lock.
Passives and these skills never wait: {freeSkills} (the [Skills](../upgrades/skills.md) pages say "plays" for them under During other skills).
They cast even during another skill, a time stop or a familiar's hold.

Rave takes two presses.
The first marks an enemy and stores the damage it takes; after the charge a second press, by you or by auto-cast, sets off the strike.
The strike waits as long as you like, but the stored damage no longer grows, and like any skill it can't be cast during a lock.

A skill is also refused while it is on cooldown, while you lack the [mana](mana.md) for it, and while your Slayer is down.
Some attack skills also need an enemy close enough ([Reach and Targets](reach-and-targets.md)).

## Auto-cast

Auto-cast goes around your familiar and your skill slots, one turn every {autoGap}, and casts what is ready on its turn.
[Auto](auto.md) has the order, what takes a turn and how your familiar fits in.

## Animations and attack speed

Most attack skills' animations speed up with your [Attack Speed](attack-speed.md), as your swing does: their hits come sooner and they end sooner.
With no bonus (attack speed {noBonus}) they play at {noBonus} × their own speed; at attack speed {exampleSpeed}, at {exampleSpeed} ×.
These play at a fixed speed instead: {fixedSkills}; and the time stop some skills start with always lasts the same, whatever your attack speed.

## Time stops

Two different things stop time, and they stop different things:

{timeStops}

Because buffs and cooldowns are frozen during a game-time stop, a buff cast just before one lasts longer in real time.

- **Stops don't stack.**
  A stop doesn't count how many others are running: whichever one restarts time first ends them all.
- **Two clocks.**
  Cooldowns, buff timers, Rave's and Full Moon's charges and spirit cooldowns count game time, so they freeze in a stop.
  The spacing between a skill's hits, the length of a time stop, auto-cast's spacing and everything a familiar waits for count real time and keep going.
- **Steps.**
  The game moves in steps of {step}, so any time on the Skills pages can come up to one step later in a fight.

## What can happen during what

{duringTable}
