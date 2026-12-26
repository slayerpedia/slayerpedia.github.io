---
title: Square
opens: 108
---

{infobox}

# {name}

The {name} is a town you walk around in with other Slayers.
It opens at **{opened}**.
There you can chat and send emotes, shout over the megaphone, throw diamonds into the fountain for a share of everyone's diamonds, help the townspeople with small quests, draw a tarot card for a silly effect of {effectTime}, and [fish](fishing.md).

## {fountainTitle} {#fountain}

Walk up to the fountain and throw {throwCost} in, up to {dailyThrows} times a day ({dailyAttemptsName}).
The fountain shows the **{savedDiamondName}** of all Slayers.
Each throw either **wins the whole pool** (everyone in the Square sees "{winMessage}"), or gives one of the small prizes below.
If you hold a {luckyCoin} (from a tarot card), the game lets you throw without diamonds, even past the daily limit.
The win is decided by the server.

{fountainTable}

The chances are each prize's weight over the {totalWeight} of all of them: the share among the throws that don't win the pool.
The server makes the roll, and the publisher posts no rates for the fountain.

## {tarotTitle} {#tarot}

{astrologer} the astrologer asks "{astrologerWord}"
Pick one of the face-down cards and you get one of the {cardCount} cards of the tarot.
Most only tell a fortune; {effectCount} also change you in the Square for {effectTime} (faster, giant, a frog…), and {rewardCard} gives a {luckyCoin} for a free fountain throw.
You can cancel an effect.
Which card you draw is decided by the server.

{tarotCards}

## Townspeople's quests

The people of the Square have small jobs for you: talk to someone, find the cat, check the clock tower, shout over the megaphone.
Finish the first and the others open one at a time, a new one {questDelay} after the last; which comes next is the server's choice.
During the Halloween and Christmas events the town gets its own chain of quests.
Each quest's rewards are given as you finish its steps.

{questTable}

## Snowball fight {#snowball-fight}

During the {snowEvent} you can throw snowballs at other Slayers.
It does no damage: a hit only covers them in snow and slows them down.

- **Getting snowballs.**
  Attack a snow-covered tree: each hit drops {snowDrop}, and you pick them up by walking over them.
  You can carry {snowCarry}, and one left on the ground is gone after {snowGround}.
- **Throwing.**
  Hold the throw to pack a bigger snowball.
  It takes more of the ones you carry, and you walk at half speed while you pack it.
- **Getting covered.**
  The snow on you adds up over every hit, and the more there is, the slower you walk.
  From the second stage on you can't throw.
- **Warming up.**
  You lose {snowThaw} snow a second, and {snowBonfire} times as fast by the bonfire next to the fountain.
  When you can't throw, each press of attack also shakes off {snowShake}.

{snowballTable}

{snowStageTable}

## Rooms, chat and the megaphone

- **Rooms.**
  There are several Squares, "{roomOne}", "{roomTwo}" and so on, each marked as normal, moderate or busy.
  You can't enter one with {clientMaxCount} or more Slayers in it ("{fullError}"), and you must wait {enterWait} between tries.
  The server's limit is {maxCount}.
- **Chat.**
  {chatNotice}
  Slayers standing still show a little status ("{statusText}").
- **Megaphone.**
  {megaphoneTip}
  A shout uses one {loudspeaker} if you have one, otherwise {megaphoneCost}; you can shout {megaphoneDaily} times a day either way, once every {megaphoneCooldown}, up to {megaphoneLength} characters.
  The Square also announces Mythic weapon and accessory summons this way.
- **Emotes.**
  {freeEmotes} emotes are free; {lockedEmotes} more are unlocked together, for good, for {emotePrice}.
  They are used in the chat.

## Looks

{emoteGallery}
