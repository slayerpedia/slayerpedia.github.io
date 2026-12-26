---
title: Eisenhart Promotion
opens: promotion 20
---

{infobox}

# {name} Promotion

The {name} promotion mission is **{mission}**: {boss} chases you while you kill his knights, and every knight you kill is time to fight him.
It opens at **{opened}**.
What all bosses share (slots, HP bars, charges, knockback, damage) is in the [Promotions](../upgrades/promotions.md#bosses) article.

## The mission

- **The chase**: {enemies} small knights come in {waves} waves of {perWave}, the next when the last one is dead.
  {boss} starts {chaseStart} units behind you and needs about {chaseTime} to reach you if you stand still, longer the more you walk.
  Once all {enemies} are dead he arrives much faster.
- **Your time against him is {time} × the knights killed ÷ {enemies}**, about {perKnight} each.
  Kill none and you lose when he arrives.
  Knights still alive at that moment are gone.
- The third knight of each wave is a big one that dies after **{bigHits} hits**, whatever their damage.
  Damage over time doesn't count.
- A knight that dies within {near} units of you knocks you back {knightKnock} units.
- **{boss} has {bars} HP bars.**
  Damage past the end of a bar is lost.
  After each of the first three he turns into a ghost and uses his ghost charge: until it is over he can't be hit and the clock stops.

## Attacks

- **Arrival**: your skills are locked while he lands, hits for his full ATK and knocks you back {arrivalKnock} units.
- **Normal attack**: hits for his full ATK, and heals him if it lands.
  The heal is {healOne} of his max HP on his first bar, {healTwo} on the second, {healThree} on the third and {healFour} on the last.
  A hit you dodge, or resist with CC Resist, heals nothing.
- **He speeds up with every normal hit**, by {speedStep} up to {speedMax} of his normal attack speed.
  His ATK also grows {atkStep} with each of his first {atkHits} hits.
  The ghost charge puts both back to normal, and the ATK doesn't grow again after it.
- **Ghost charge**, {specials} times in a fight: one hit for his full ATK that knocks you back {chargeKnock} units, a dash after you, then a hit for {finalHit} of his ATK that knocks you back {finalKnock}.
  **Then your skills slow down**, a column at a time from slots 5 and 10 to slots 1 and 6, one every {slowStep}.
  Each column cools down at {slowSpeed} speed for {slowTime}, and your attack speed drops to {attackSlow} for {attackSlowTime}.

Freezing or stunning him stops his normal attacks, but not the arrival or the dash.
