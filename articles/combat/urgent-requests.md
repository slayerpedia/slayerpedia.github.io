---
title: Urgent Requests
opens: stage TimeAttackMissionData.StartStageNum
---

{infobox}

# Urgent Requests

{kir} (pictured) hands out **{name}s**: {requestCount} timed battles that come one at a time, in order, from “{firstTitle}” to “{lastTitle}”.
Each must be cleared within its time window, from {shortestWindow} to {longestWindow}, and pays one reward.
The first comes at stage {firstStage} once you are {firstPromotion} or higher; the last at stage {lastStage}.

## How it works

- **One at a time.**
  A new request comes {wait} after you clear the one before and claim its reward, as soon as your best stage has reached the stage it asks for.
  {kir}'s window opens by itself when it arrives.
  After request {requestCount} there are no more.
- **The time window.**
  From the moment a request arrives, a clock counts down its window (a few hours to {longestWindow}; one request gives only {shortestWindow}).
  Inside it you may fight the battle as often as you like: entering costs nothing.
- **The battle.**
  You fight alone (your companion stays out), against a timer of {shortestTimer} to {longestTimer}.
  Some battles are the boss alone, some waves and then the boss, and some ask you to defeat a whole horde (the next wave comes when {nextLeft} or fewer are left).
  Every request's battle is in the [list below](#enemies).
- **Claim the reward.**
  Once the battle is won, {kir} asks you to claim it (“{claimText}”), and the window shows how much time you had left.
  The reward is the amount listed, nothing more.
- **{extensionName}.**
  If the window runs out first, the battle closes and the only button left is {extensionName}: {extensionCost} to recharge the time and try again.
  The next request waits until this one is cleared and claimed.

## Every request

The requests in the order they come, with the stage each waits for, its time window and its reward:

{requestTable}

## How strong the enemies are

The enemies are not fixed: they are measured against the boss of your best stage.
Each enemy has that boss's HP times its own HP rate (times its size, for the ordinary ones), and times a factor for your promotion.
Its ATK is that boss's ATK times its own ATK rate, divided by {stageBossAtk}: an enemy with a rate of 1 hits {stageBossAtk} times softer than the boss does in its own fight.
So a request gets harder as your stage rises, while your promotion's factor mostly falls as you climb (it rises again from {riseAt}).

{formula}

All of them have {accuracy} Accuracy{accuracyExceptions} and {dodge} Dodge{dodgeExceptions}, and attack every {attackWait}{waitExceptions} ([Accuracy and Dodge](../stats/accuracy-and-dodge.md), [Attack Speed](../stats/attack-speed.md)).
For example, at {exampleClass} request {exampleRequest}'s {exampleBoss} has {exampleRate} × {exampleFactor} = {exampleTotal} times the HP of your best stage's boss.

### Enemy HP by promotion {#promotion}

Your promotion's factor for each request (the promotion as the game recorded it for the request).
Requests with the same factors share a column:

{promotionTable}

## The enemies of every request {#enemies}

Each request's boss and other enemies (hover a picture for its name), what the battle asks, its timer, and their HP and ATK as a multiple of your best stage's boss (the HP before your promotion's factor above; an enemy's HP with its size; a range when the enemies differ):

{enemyTable}

## History

Urgent Requests began as a limited-time event and were later added to the game for good.
They are first in the {firstVersion} version (the {beforeVersion} version has none), with {firstCount} requests up to stage {firstLastStage}.
In {loweredVersion} the enemies' HP at the early promotions was lowered.
Requests {addedFirst} to {addedLast} (stages {addedFirstStage} to {addedLastStage}) came between the {lastOldVersion} and {grownVersion} versions, making the {requestCount} there are now.
