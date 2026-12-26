---
title: Karma
opens: 315
---

{infobox}

# Karma

Karma is a gauge from 0 to {top} that leans toward {light} or {dark} depending on how you answer the questions the game asks you.
It starts in the middle, at {start}.
Each stage it reaches changes how hard your skills hit stage bosses, and the stages near each end improve an Immortal skill and unlock a spirit.
Karma opens at **{opened}**.

{light} spreads the bonus across **all** your attack skills.
{dark} pours it into your **first** attack skill and weakens the rest.

## Alignment stages

Where the gauge sits decides your stage, and the damage multiplier your attack skills get in a stage boss battle:

{stageTable}

You keep what a stage unlocks, even after the gauge moves away from it.
See [Immortal Skills](../skills/immortal-skills.md) for what the two skills gain.

## How the bonus works

- It only applies in **stage boss battles**: not to normal waves, special bosses or dungeons.
- It only applies to **active attack skills**.
  Buffs and passive skills never get it.
- Your **first attack skill** is the first one in your skill slots.
  It gets the bonus for all attack skills plus its own (at {darkTopName}: {allBonus} {oneBonus}).
- **{raveName}** never gets a karma bonus and never counts as your first skill.
  If it sits in your first slot, the next attack skill takes the first-skill bonus instead.

## Leo and Veil

{spiritCards}

- **{leoName}** ({leoStage}): {leoSkill}.
  The bonus follows your HP as it changes: the more HP you have, the more damage.
- **{veilName}** ({veilStage}): {veilSkill}.
  A stack is gained each time you cast **{burnName}**, which spends your HP.
  Taking damage doesn't count.
  Stacks build up in every battle, stage farming included, up to {veilStacks}, and start again from 0 in each new battle and each round of a stage.
- Both raise your own damage, so they work against **every** enemy, dungeon bosses included.
- With both active, their bonuses multiply.
- In the partner slot, a spirit's skill is ×{partner} stronger.

{spiritTable}

## Moving the gauge

Every question has one answer that moves the gauge and one that doesn't (daily questions have a Light answer and a Darkness answer).
How far an answer moves it depends on three things:

- **The question:** a daily question is worth {dailyPoints} points and an activity or milestone question {contentPoints}.
- **Your promotion:** higher promotions move the gauge further (the multiplier below).
- **Coming back:** an answer that pulls you back toward the other side counts **×{comeback}**.
  That only applies while you're on one side; it never applies at Neutral.

Points are rounded down, and the gauge never goes below 0 or above {top}.

{classTable}

## Activity questions

Some activities can ask you a question as you do them.
The rules:

- At most **one Light and one Darkness** activity question a day.
- After an activity asks, it can't ask again for **{wait}**.
- The question waits for a quiet moment: it appears once no window is open and you're in a normal stage, not a boss fight.
  A question that is waiting isn't lost.
- The day's question is used up as soon as it appears, even if you pick the answer that doesn't move the gauge.

{activityTable}

To get one every day, do a different one of a side's {activityCount} activities each day, and start again on day {restartDay}.

## Daily questions

Once a day you can look within and answer one question.
The game picks today's question for you from the {dailyCount} below.
Answering it uses up the day's question; the next one comes after the daily reset.

{dailyTable}

## Milestone questions

These come once each, the first time you reach the milestone, and ignore the daily limit and the {wait} wait.
Each side has {milestoneCount} of them.

{milestoneTable}

Once you have reached Light 3 or Darkness 3 at least once, the karma options let you switch off the Light or the Darkness activity and milestone questions.
