---
title: Quests
---

{infobox}

# {name}

Quests are the game's to-do lists.
A new Slayer is led by a chain of **guide quests** at the bottom of the screen; then the **{panelName}** panel opens with {dailyWord}s that reset every day, {repeatWord}s that can be claimed again and again, and {achievementWord}s.
Every day's login pays an **{loginWord}** reward.
New and growing players get three **Training Diaries** of daily missions, and players coming back after a long break get a login event and **Welcome Back Missions**.
Event attendance and event daily missions are part of each event ([Seasonal Events](../events/seasonal-events.md)), and paid passes are in the [Shop](shop.md#passes).

## Guide quests

From the first battle, one guide quest at a time is shown at the bottom of the screen; claiming it shows the next.
There are {guideCount}, each paying {guideCurrency}s ({guideFirst} for the first, up to {guideLast}; {guideTotal} in all).
For a quest to raise a stat, level or stage, the goal is the level or stage to reach; for the others, how many times to do it.
The guide also opens the menus: the Shop tab after guide quest {guideShop}, Equipment after guide quest {guideEquipment}, [Skills](../upgrades/skills.md) after guide quest {guideSkills}, the Quests panel after guide quest {guideQuests}, [Adventure](../combat/adventure.md) after guide quest {guideAdventure}, and the first Training Diary after guide quest {guideDiary}.

Each guide quest has two versions of its goal, and the game's server tells each account which one it plays: an A/B test.
They differ in {twoColumnCount} quests (shown below as "a / b", or both quests when the whole quest differs); the rest are the same for everyone.

{guideTable}

## {panelName} panel {#quests-panel}

### {dailyTitle} {#daily-quests}

{dailyCount} quests that reset at the daily reset.
Each is claimed once a day.
{featherQuestCount} pay {featherEach} each; the one for clearing the others pays {dailyDiamonds}.
If you already hold {featherCap} or more Glow Feathers (the most you can carry), a feather quest pays {featherFallback} instead.
A full day gives {dailyFeathers} feathers and {dailyDiamondCount} Diamonds.

{dailyTable}

### {repeatTitle} {#repeatable-quests}

These never reset: they count your whole account's progress (best stage, total play time, kills, summons, upgrade levels).
Every step of the goal finished pays {repeatCurrency}s once, and a claim takes every finished step at once (the reward times the steps).
The quest's level shows how many steps were claimed.

{repeatTable}

### {achievementTitle} {#achievements}

Like the repeatable quests they never reset, but they pay {achievementCurrency}s and are claimed one step at a time: the goal of the next step is one step higher (level {levelStepOne}, {levelStepTwo}, {levelStepThree} … for character levels).

{achievementTable}

## {loginWord} {#login-reward}

Once a day the {loginReward} can be claimed, the next day of a calendar of {loginDays}: {loginBase} on most days, {loginBigDays} ({loginTotal} over {loginDays}).
Only logging in counts: a missed day is not lost, the calendar just moves on one day per claim, and it starts over after the last day.

Not a quest, but paid at login too: the **idle reward** for the time you were away counts at most {offlineMax}, and watching an ad when claiming it adds {offlineBonus} %.

## Slayer's Training Diaries {#training-diaries}

Not the [Training Diary](../combat/training-diary.md) sparring mode, which only shares the name.
Three diaries of daily missions lead a player through the game's systems, each for a limited time set by the server (the time left is shown in it).
Its missions pay {diamond}s.
A new day's missions open each calendar day after a diary starts, and every mission stays open until it ends.
Each mission pays its own reward and is worth {missionScore} point; the points unlock steps with a free reward each, and the diary's pass, sold in the [Shop](shop.md#passes), adds a second reward to every step.
Some amounts of the first diary come in versions the server picks per account ("a / b" below).

### {newbieHeading} {#newbie-diary}

Opens when the first {guideDiary} guide quests are done (for a new account).
It has {newbieMissionCount} missions over {newbieDays}, {newbiePoints} points in all: {newbieSteps}.
Its pass is the **{newbiePass}**.

{newbieMissions}

### {middleHeading} {#middle-diary}

Opens at stage {middleStage}, {gapHours} after the previous diary ends.
It has {middleMissionCount} missions over {middleDays}, {middlePoints} points in all: {middleSteps}.
Its pass is the **{middlePass}**.

{middleMissions}

### {highHeading} {#high-diary}

Opens at stage {highStage}, {gapHours} after the previous diary ends.
It has {highMissionCount} missions over {highDays}, {highPoints} points in all: {highSteps}.
Its pass is the **{highPass}**.

{highMissions}

### Growth Gifts {#growth-gifts}

A new account also gets gifts in the mailbox as it clears stages:

{growthTable}

## Returning players

### {welcomeTitle} {#returning-login}

A player coming back after a long time away gets a login event of one of {welcomeTypeCount} lengths (the server picks which).
{welcomeText}

{welcomeTable}

### {missionsTitle} {#welcome-back-missions}

While the returning login event runs, reaching the **{welcomePromotion}** promotion starts {welcomeMissionCount} missions to finish within {missionTime}; their rewards can be claimed for {rewardTime} more.
Each mission done strikes a sealed chest of {chestHp} HP for {chestDamage}, and the chest gives a reward as its HP falls:

{welcomeMissionTable}

The chest's rewards:

{welcomeRewardTable}
