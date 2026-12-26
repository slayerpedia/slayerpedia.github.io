---
title: Guild
opens: 309
---

{infobox}

# {name}

A guild is a group of up to {memberMax} players who share a hall, a **{beastName}** they raise together, a shop and weekly activities.
Guilds open at **{opened}**: a letter from the Kingdom of Aslan invites you in, and joining your first guild gives {firstGift}.
Every day you **connect** with the Divine Beast; that raises the guild's level, and each level strengthens one of the beast's four blessings: more members, bigger connection rewards, more shop items and the beast's own strength.
The hall also holds the [{shopTitle}](#guild-shop), the [minigames](#minigames) (from guild level {miniGameLevel}), the [{requestTitle}](#guild-request) (from guild level {requestLevel}) and the airship to [Dragon Valley](../combat/dragon-valley.md) (from guild level {raidLevel}).
Most of what a guild does is decided by the game's server; this page shows what the game itself holds.

## Joining and founding

- **Joining** opens at {opened}.
  Search for a guild or pick one the game recommends.
  A guild is either **{openGuild}** (you join at once) or **{requestGuild}** (its master or a vice master accepts you), and sets a lowest promotion to join.
  A guild keeps up to {maxApplications} applications at a time.
- **Founding** a guild takes the {founderPromotion} promotion and {foundCost}.
  You pick a name ({nameRule}), an introduction, an emblem and its colours, how players join and the lowest promotion ({defaultPromotion} unless you change it).
- **Ranks.**
  The founder is the **{masterName}**, who can appoint up to {subMasterMax} **{subMasterName}s** and choose which of accepting applicants, expelling members and seeing the members' activity they may do.
  The master can hand the guild to another member.
- **Leaving.**
  After you leave, or the master disbands an empty guild, you must wait {leaveWait} before joining or founding another.

## Guild level and the Divine Beast

### Connecting {#connecting}

Each member can connect with the Divine Beast {connectTimes} times a day.
The first connection of the day is free; the next ones cost {connectCosts}.
While the beast is an egg, each connection is one of four you pick: {eggActions}.
Once it has hatched (guild level {hatchLevel}) there is one button, named for the beast's own way ({beastActions}).
Each connection gives the reward of the guild's **{assistName}** level: from {startAffinity} {affinityName}, {startContribution} {contributionName} and {startCoin} {coinName}s at the start, to {topAffinity}, {topContribution} and {topCoin} at the top.

- **{affinityName}** is the guild's experience: it fills the beast's gauge, and the beast's level is the guild's level.
  It takes {totalAffinity} in all to reach level {maxLevel}.
- **{contributionName}** is each member's record of what they did for the guild: the member list shows it as this week's contribution.
  {quizTitle}, the minigame missions and the {requestTitle} give it too.
- **{coinName}s** are spent in the [{shopTitle}](#guild-shop).

### {blessingTitle}: the four blessings {#blessings}

Up to level {fullLevels}, each level the guild gains raises one of the beast's blessings by 1; past it only {lateRises}:

- **{abilityName}**: the beast's rank and form (pictured [below](#looks)); it decides how strong the beast is when it fights beside you in [Dragon Valley](../combat/dragon-valley.md).
- **{memberName}**: the most members the guild can hold, from {memberMin} to {memberMax}.
- **{assistName}**: the reward each connection gives.
- **{shopUnlockName}**: the shop level; each level opens more items in the Guild Shop.

From {abilityName} {changeRank}, the master can change which of the four beasts the guild has for {changeCost}; only its looks change.
The levels, with each level's new blessing in bold:

{levelTable}

## {shopTitle} {#guild-shop}

The shop takes two currencies: {coin}s (from connecting, the minigames and the {requestTitle}) and {skinCoin}s (from the {requestTitle} and the {skinCoinSource}).
{shopNote}
Each item can be bought a set number of times a day, week or month; items marked with a guild level open when the guild reaches it (the {shopUnlockName} level shown beside it).
The blessing scrolls take effect as soon as you buy them.

{shopTable}

For {skinCoinName}s the shop sells {skinCount} looks, {skinPrices} coins each and once each: costumes such as the {skinExample} and their matching weapon looks.
They are shown with the rest of the looks in [Skins](skins.md).

### {todayTitle} {#todays-item}

The second daily item is one skill's cards, a different one each day from this list (which one is today's is set by the game's server): {todayList}.

### The boxes {#boxes}

What each box in the shop holds, and the chance of each.

{boxTable}

{postedLine}

## Minigames {#minigames}

From guild level {miniGameLevel} ({miniGameLocked}) the guild's host, Doto, runs one minigame at a time, for a season the game's server sets.
Every member's best score counts toward two rankings: the guilds and the members of your guild.
Scores are tallied for {settlement} at the end of a season; {rankingInfo}

- **[{duelName}](#duel)**: beat one opponent after another by picking the right element.
- **{quizName}**: Doto asks one true-or-false question a day (question 1 on the season's first day, and so on).
  You can change your answer until it is scored.
  The next day, members who answered get {quizBonusOne} if they were right, and {quizBonusTwo} more if over half of the members who answered were right.
- **[{relayName}](#bridge-battle)**: the same against the clock, on a bridge.

### Daily missions {#daily-missions}

Each day you get {missionSlots} missions for the minigame that is running: one picked at random from each line below.

{missionTable}

### {duelName} {#duel}

You have {duelHearts} hearts.
Each opponent shows the elements it may use, and you pick one of those you are offered; which of its own it uses is up to chance.

- **{elementWheel}.**
- **Same element:** tap as fast as you can to fill the gauge.
  It empties by itself, and you have {tapTime}.
- **{fire} and {wind}, or {water} and {earth}:** a marker moves over a bar, and you win by tapping while it is in the marked part.
- **Light** beats every element.
  Its button fills a little with every win, more on a streak, and is empty again once used.
- **A win** scores the opponent's points, plus a bonus that grows with your streak.
- **A loss**, or no pick in time, costs a heart.
  Opponent {lastDuel} uses only Light, and losing to it ends the game.

{duelTable}

### {relayName} {#bridge-battle}

Opponents come one by one, and you pick the element that beats each ([as in the duel](#duel)).
It ends when the time or your {bridgeHearts} hearts run out.

- **Time:** you start with {bridgeTime}, which is also the most you can have, and it runs faster the longer you last.
  A win gives {winTime}, a win against a question mark {hiddenTime}, and one against Doto {dotoTime}.
- **Hearts:** a loss costs one and ends your combo, a draw costs half of one.
- **Question marks:** after the first {hiddenAfter} opponents, {hiddenChance} of them hide their element.
- **Fever:** a win adds 1 to the gauge and Doto {feverDoto}.
  At {feverWins} every button wins, for {feverTime} or {feverKills} wins.
- **Doto** comes after every {dotoAfter} opponents and takes {dotoElements} right picks in a row.
  A wrong one costs a heart and Doto leaves.

Beating Doto gives one of four skills at random:

- {fire}: the fever gauge fills ×{rageTimes} as fast for {rageTime}.
- {water}: the next {blizzardCount} opponents are all {water}.
- {earth}: a heart and {manaTime} back.
- {wind}: beats the next {thunderCount} opponents for you.

Your score is {winPoints} a win, plus {comboPoints} × your best combo.

## {requestTitle} {#guild-request}

{requestInfo}
From guild level {requestLevel}, each week brings {requestCount} requests, I to {lastRoman}, each in a corrupted area with its own element, battle, **{advantageTitle}** (a help) and **{penaltyTitle}** (a handicap); the server picks them.
Each request can be purified by a set number of members; you clear one request a week, then submit its certificate for your reward (or cancel it to try another).
You may also **{searchName}** an area first: a practice battle with no reward.

{requestTable}

You pick the difficulty: any promotion from {lowestPromotion} up to your own.
Each one's enemies are those of a certain stage ([below](#request-rewards)), made stronger by the request's number and the kind of battle.
The battles come in three kinds:

{battleTable}

The help and handicap of a request are one of each of these (the numbers vary by request):

- **{advantageTitle}**: {advantages}; or one named skill made stronger.
- **{penaltyTitle}**: {penalties}.
  Skills you can't use stay locked for the whole battle.
  The freeze goes through your skill slots in order, one every {freezeEvery}, and what it freezes stays frozen until the battle ends.

You fight a request without your [companion](../upgrades/companions.md).

### Rewards {#request-rewards}

Your own reward depends on the difficulty you cleared and the request's number (I gives the least, {lastRoman} the most):

{personalTable}

The guild's members together build up points with their requests; at each total every member can claim the guild reward once.
Past {lastTier} points come the additional rewards.

{tierTable}

## Dragon Valley

At guild level {raidLevel} the guild's airship flies to [Dragon Valley](../combat/dragon-valley.md), where the members hunt Wyverns together and the Divine Beast fights beside them.
It has its own article.

## Looks

### The Divine Beast {#divine-beast-looks}

A new guild receives a {eggName}.
It hatches at guild level {hatchLevel} ({abilityName} {hatchRank}) into one of four beasts: the game says it is the one matching the way the members [connected](#connecting) with the egg most, each beast's way named under it.
All four give the same blessings.
The beast grows a new form at each level of {abilityName}.

{beastLooks}

### Guild Request bosses {#request-bosses}

The {areaCount} corrupted areas a [{requestTitle}](#guild-request) can send you to, by element: each area's boss, and the enemies that fill its waves.

{areaGallery}
