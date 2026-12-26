---
title: Auto
---

# Auto

With {autoName} on, the game casts your skills and your [familiar](../upgrades/familiars.md) for you.
It goes around your loadout in slot order and gives everything in it a turn.

## Turning it on

- **The {autoName} button** turns auto on or off for everything at once.
  Above level {startLevel} it turns itself on {startWait} after the game loads.
  Up to level {startLevel} it starts off.
- **Each skill** also has its own auto on/off, and so does your familiar.
  Every preset keeps its own.

You can still press skills yourself while auto is on.

## Taking turns

Auto goes around in a circle:

1. Your familiar, if its auto is on.
2. Your skill slots, from the first to the last.
3. Back to your familiar.

The first turn comes the moment you turn {autoName} on.
Each turn takes {turn}, even when nothing gets cast.

- **Auto doesn't go back to the first slot after a cast.**
  It carries on with the next slot.
- **It keeps going around during a [skill lock](skill-casting.md#the-locks).**
  When the lock ends, the next skill to get a turn is cast, whatever slot it is in.
- **It keeps going around between fights too,** so a fight can start on any slot.
  Turning {autoName} off and on starts it again from your familiar.

The more skills are ready at once, the longer each one waits for its next turn:

{roundFormula}

Each time around can take up to {step} longer, because the game moves in steps.

## What takes a turn

{turnTable}

So each time around gets shorter as your skills go on cooldown.

## Example

{exampleSkills} skills are ready, and each locks the others for {exampleLock}.
The familiar is on auto and was already used this fight.

{exampleTable}

They go off in the order {exampleOrder}.
The last one is cast {exampleLate} later than if every skill had started right when the lock before it ended.

## What auto checks

Auto casts a skill on its turn if you could cast it by hand at that moment: it is off cooldown, nothing locks it, you have the mana and an enemy is close enough if it needs one.
It checks nothing else.
It doesn't save buffs for a boss, wait for more enemies or line skills up with each other.

These skills work a little differently:

- **{phantom}** copies the last skill that fits, so on auto it casts whichever one went off last before its turn.
  With nothing copied yet, its turn passes.
- **Rave** gets both its presses from auto.
  The strike goes off on its first turn after the charge with an enemy close enough.
- **Flame Strike** uses one charge a turn, so your other ready skills get their turns in between.
- **Full Moon** blocks your other skills while it charges.
  They still take their turns, but nothing is cast.

## Your familiar

- **It gets one turn each time around, like a skill.**
  It can't start during a skill lock, so your skills can go off before it.
- **Auto uses it on the first turn it can.**
  KU and SHA need an enemy in range.
  PE doesn't, so it can go off before any enemy is near.
- **It is used once a fight.**
  After that its turn still takes {turn} each time around.
- **At {kuStar} ({immortal}), KU can be used twice a fight.**
  Its {kuWait} cooldown starts at the first use, and pauses while time is stopped, like during KU's own attack.
  After that, auto uses it again on its first turn with an enemy in range.
  There is no third use, but a new fight gives you both again.

**PO doesn't need auto.**
It goes off by itself at the start of a fight, even with {autoName} off, and it takes no turns.
It can start during a skill lock, but it waits for the skill to end before it holds your Slayer.
Putting PO in a preset turns that preset's familiar auto off.
It stays off when you swap PO for another familiar, until you turn it back on.

## Spirits and beasts

[Spirits](../upgrades/spirits.md) and [beasts](../upgrades/beast.md) aren't part of auto.
They use their skills by themselves, with {autoName} on or off, and take no turns.
