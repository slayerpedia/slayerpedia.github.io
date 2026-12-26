---
title: Enemy Stats
---

# Enemy Stats

Every enemy has HP, ATK, a wait between its attacks, {accuracy} and {dodge}, and in some scenarios an element.
Enemies have **no defense**, no resistance to elements and no critical hits: your hits come off their HP whole, and theirs land as they are.

## The formulas

{formula}

- **The scenario's values** depend on the stage, floor or difficulty you are on ([below](#by-scenario)).
- **The monster's factors** belong to each kind of monster: HP ×{hpFactors}, ATK ×{atkFactors}.
  Stages and their bosses, companion battles and the [Dimensional Rift](../combat/dimensional-rift.md) don't use them.
- **The boss factor** is the scenario's own, or the same for a whole mode (×{bossAtk} ATK for stage, [Adventure](../combat/adventure.md) and [Mine](../combat/closed-mine.md) bosses, ×{bossHp} HP for Adventure and Mine bosses).
- **{elfName}** ([Ellie's passive](../upgrades/ellie.md)) cuts enemies' HP by {elfStep} % a level, up to {elfMax} %.
  Bosses with HP bars, the Dimensional Rift, Training and fixed-stat battles skip it.
- **The wait** is the seconds an enemy waits between attacks ([Attack Speed](attack-speed.md)).
  **{accuracy}** and **{dodge}** are set against yours ([Accuracy and Dodge](accuracy-and-dodge.md)).
  Its **element** decides the wheel for your skills ([Elemental Damage](elemental-damage.md)).

## By scenario

Each scenario's values, before the monster and boss factors:

{scenarioTable}

- Stage monsters never attack: only the stage boss does.
- The [Dimensional Rift](../combat/dimensional-rift.md)'s demons and the Lord battles' bosses grow by difficulty and by HP bar; their articles show how.
- [Guild quests](../general/guild.md#guild-request), Dragon Valley searches, Theme Dungeons and the Time Attack promotion battles take their HP and ATK from a stage's boss, scaled by their own factors.
- Some bosses change as they fight: they gain ATK every second, heal, raise shields, or hit for a share of your HP ([HP and Recovery](hp-and-recovery.md)).

## What enemies don't have

- **Defense:** after the hit's bonuses ([Attack](attack.md)), all of it comes off their HP.
  A few bosses take less while shielded.
- **Element resistance:** only the wheel's ×{weak} when their element beats your skill's ([Elemental Damage](elemental-damage.md)).
- **Critical hits:** an enemy's hit is always its ATK ([Critical Hits and Death Strike](critical-hits-and-death-strike.md)).
- **Regeneration:** enemies don't recover HP, except a few bosses that heal in their own ways.
