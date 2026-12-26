---
title: HP and Recovery
---

# HP and Recovery

**HP** is how much damage you can take; **HP Recovery** is how much HP you get back every second.
They are built the same way, and promotion and accessories raise both.

## The formulas

{formula}

- Sources inside one bracket add; the brackets multiply.
  Each step drops its fractions.
- Your HP fills up only when a battle starts.
  Raising Max HP during a battle doesn't fill the new part.
- Recovery ticks on game time: it pauses while time is stopped, and stops while you are dead.

## The base

{baseTable}

HP's base is then multiplied by **Character HP**, Recovery's by the soul gems only:

{percentTable}

## Promotion and accessories

These multiply HP and Recovery alike.

{promotionTable}

[Accessories](../upgrades/accessories.md): the equipped one adds its HP %, and every one you own adds its Owned Bonus (rounded up).

## Extra HP and Extra HP Recovery

Two separate sums: Extra HP doesn't raise Recovery.

{extraTable}

**{mantraName}** (an Immortal skill) multiplies both on its own: +{mantraFirst} % plus {mantraStep} a level, +{mantraMax} % at level {mantraLevel}, without equipping it.

## The multipliers

After the brackets, each of these multiplies on its own:

{multiplierTable}

## Heals

- **{blessingName}**: heals {blessingHeal} of Max HP.
  **{moonName}**: {moonHeal} of Max HP, and mana.
- **{buffHealName}** heals once per buff; **{rekindleName}** revives you at {rekindleHp} % HP ([below](#death)).
- Some Lord battles' buffs heal over time.
- No lifesteal and no healing on kills.
  While **{noHealName}** is active you don't recover.
  In Dragon Valley, the rune Dangerous Contract blocks every heal; in Lord battles' Nightmare stages, Recovery is cut by {nightmareHeal} %.

## Damage taken

You have no defense stat.
A hit that lands ([Dodge](accuracy-and-dodge.md)) is multiplied by each of these that applies:

- **{mihoName}** ([Miho's passive](../upgrades/miho.md)): −{mihoStep} % a level, −{mihoMax} % at level {mihoLevel}.
- **Skill Refinement** "{resistName}": {resistRange} % a line, on every equipped skill.
- **{demonHuntName}** at Skill Awakening 2: −{demonHunt} %.
  The familiar Ti's skill: −{tiCut} % for {tiTime}.
- Lord battles' Nightmare stages: "DMG Taken increased" +{nightmareTaken} %.
  **{rekindleName}**: ×{rekindleTaken} until it has revived you.

Most hits counted from your Max HP are lowered too.
A few take their full share, such as the throw and smash in the [Gigarock Promotion](../promotions/gigarock-promotion.md) and the change of boss in the [Aurorite Promotion](../promotions/aurorite-promotion.md).
**Shields** take damage before your HP:

- **{shieldName}**: a shield of {shieldText} of Max HP while it lasts.
- **{mantraName}**, with its [karma](../upgrades/karma.md): {mantraShare} % of Max HP for {mantraTime}, the first time HP drops below {mantraBelow} % in a battle.
- A new shield of the same kind replaces the old one.

**{halfName}** spends half your current HP, past shields: it alone can't kill you.

## Death

At 0 HP, the first of these that applies:

1. In a Lord battle with the death-save buff: back to {worldBossSave} % HP, once.
2. **{rekindleName}**: after {rekindleWait} you revive at {rekindleHp} % HP with an ATK bonus ([Attack](attack.md)), once.
3. Otherwise you are defeated: after {rekindleWait} the battle ends.
  On a stage, the same stage starts again.

## Enemies' HP

An enemy's HP is its scenario's value, scaled by the monster and, for bosses, the battle's boss factor; then **{elfName}** ([Ellie's passive](../upgrades/ellie.md)) takes up to {elfMax} % off it ({elfStep} % a level).
Some bosses with HP bars and the Dimensional Rift, Training and fixed-stat battles skip that cut.
Enemies don't regenerate, except a few bosses that heal in their own ways.
