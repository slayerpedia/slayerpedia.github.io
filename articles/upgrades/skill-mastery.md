---
title: Skill Mastery
opens: 301
---

{infobox}

# {name}

{name} opens at **{opened}**.
It is a tree of {nodeCount} nodes on {pageCount} pages.
You level its nodes with {pointName}s, which you earn by reaching goals with your skills, spirits, companions and familiars.
Its nodes raise your stats, give one-time rewards, and **awaken your skills**: an awakened skill hits up to ×{topFactor} harder and gains an extra effect.

## The tree

Each page is a small tree, read from the top down.
A node opens once every node it is linked to above it is at its top level, and the next page opens once the page before it is finished.
Hover a node for what it gives.

{legend}

{pages}

## {awakeningName} {#skill-awakening}

Each main node awakens a kind of skill one step ({stepList}): every skill of that kind at once.
Awakening {plainSteps} is opened with {pointName}s and an item; awakenings {battleSteps} are won in a battle, which you can enter only with every skill it awakens equipped ({mustSkill}).
After the win, the node is finished with one more press, which costs nothing.
The battles on page {presetPages} are fought with fixed stats in place of your own: {presetStats}.
The third wave has one Ancient enemy: beat it and, for the rest of the battle, the skill you are awakening works as if it were awakened already.

An awakened skill's damage is multiplied (the game's skill text shows the higher value), its timing and reach can change (see the [Skills](../skills/fire-skills.md) pages, which have a Skill Awakening picker), and it gains the extra effects listed, each from the awakening its number shows (the game names those of awakenings {namedSteps}; those of awakening {unnamedSteps} it does not describe).
Where each awakening is, what it costs or which battle wins it, the damage at each step and the extra effects:

{awakeningTable}

## Stats

Every other node raises a stat by a fixed % for each of its levels.
All of them together give:

{statTable}

{goldName} raises the gold monsters drop; {expName} the EXP you earn.

## Pages and costs

A node's levels all cost the same.
In all, the tree takes {totalPoints} and these items: {items}.
Each page, what finishing it costs, its battles, the awakenings on it and the rewards it gives once:

{pageTable}

There is no reset: a level spent stays.

## {pointName}s {#mastery-points}

{pointIcon}{pointInfo} You earn them from the {collectionName} list: each entry asks one or more things to reach a goal, and every goal all of them reach is a level of the entry, worth its points.
For skills, goal n is every listed skill at level n; for familiars, a higher star of the familiar you own (the first goal is ★{firstStar}).
In all, the list gives {collectionTotal}, against the {totalPoints} the tree takes.

{collectionTable}
