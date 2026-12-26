// The Square's values (square.md writes the words). `facts` holds the constants no table has (facts/square.json).
const DIAMOND = 1;  // the CurrencyTypes value of the Diamond
const PICTURES = "popup/Prefabs/Popup/PopupPlaza/";  // the Square's pictures
// the events a townspeople's quest chain belongs to (PlazaQuestData.EventType; 0: always there)
const QUEST_EVENTS = { 0: "Always", 48: "Halloween event", 49: "Christmas event" };
// the tarot effects (PlazaTarotCardData.TarotEffectType) that are a multiplier: speed, attack speed, size, frozen speed
const MULTIPLIER_EFFECTS = [1, 2, 3, 7];
const REWARD_EFFECT = 6;  // the tarot effect that is a reward (the Lucky Coin) and not a change

export default function (helpers, facts) {
  const { text, gameText, plain, escapeHtml, padded, sortBy, sum, picture, artPath, number, percent, duration,
    columnTable, gallery, infobox, load, currency, currencyIcon, currencyCount, reward, noWrap, dim } = helpers;
  const [rooms] = load("PlazaConfigData"), [fountain] = load("PlazaFountainConfigData");
  const [megaphone] = load("PlazaMegaphoneConfigData"), [emotePurchase] = load("EmoticonPurchaseData");
  const diamond = currency(DIAMOND);
  const iconAndName = info => `${currencyIcon(info)} ${escapeHtml(info.name)}`;

  // the Lucky Coin has no English name of its own, so it takes the tarot card's words
  const luckyCoin = { ...currency(facts.luckyCoin), name: plain("PLAZA_CARD_EFFECT_9").replace(/^Obtain\s+/i, "") };
  const prize = (type, index, count) => type === facts.luckyCoin
    ? noWrap(`${currencyIcon(luckyCoin)} ${number(count)} ${escapeHtml(luckyCoin.name)}`)
    : reward(type, index, count);

  // the fountain: each small prize's weight over all of them
  const fountainRewards = load("PlazaFountainRewardData");
  const totalWeight = sum(fountainRewards.map(row => row.Rate));
  const fountainTable = columnTable(fountainRewards, [
    ["Small prize", row => prize(row.CurrencyType, row.CurrencyIndex, row.Amount)],
    ["Chance", "r", row => percent(100 * row.Rate / totalWeight)],
  ]);

  // the tarot: each card with its effect and how much of it
  const tarotCards = load("PlazaTarotCardData");
  const cardName = card => text(`PLAZA_TAROT_CARD_${card.Id}`);
  const effectText = card => {
    const words = escapeHtml(plain(`PLAZA_CARD_EFFECT_${facts.tarotEffect[card.Id] ?? "NONE"}`));
    if (!card.TarotEffectType) return dim(words);
    if (card.TarotEffectType === REWARD_EFFECT) return `${words} ×${number(card.RewardAmount)}`;
    return MULTIPLIER_EFFECTS.includes(card.TarotEffectType) ? `${words} ×${number(card.TarotEffectValue)}` : words;
  };
  const tarotGallery = gallery(tarotCards.map(card => {
    const path = `${PICTURES}PopupPlazaTarot/TarotCards_Card_0_${card.Id - 1}.png`;
    return `${picture(path, "md", cardName(card))}<br><b>${cardName(card)}</b><br>${effectText(card)}`;
  }), 100);
  const timedCard = tarotCards.find(card => card.EffectDurationSeconds > 0);
  const rewardCard = tarotCards.find(card => card.TarotEffectType === REWARD_EFFECT);

  // the townspeople's quests: their steps in order, and what each step gives
  const quests = load("PlazaQuestData"), questSteps = load("PlazaQuestDetailData");
  const stepsOf = quest => sortBy(questSteps.filter(step => step.QuestIndex === quest.Id), "Step");
  const when = quest => {
    const event = QUEST_EVENTS[quest.EventType];
    if (event === undefined) throw new Error(`quest ${quest.Id}: no name for the event type ${quest.EventType}`);
    return escapeHtml(event);
  };
  const stepText = step => {
    const what = step.QuestTitleFormat ? gameText(step.QuestTitleFormat) : "";
    const count = step.SubQuestCount > 1 ? ` ×${number(step.SubQuestCount)}` : "";
    return escapeHtml(gameText(step.QuestTitle).replace("{0}", what) + count);
  };
  const questTable = columnTable(quests, [
    ["When", when],
    ["Steps", quest => stepsOf(quest).filter(step => step.QuestTitle).map(stepText).join(" → ")],
    ["Reward", quest => stepsOf(quest).filter(step => step.RewardCurrencyType && step.RewardAmount)
      .map(step => prize(step.RewardCurrencyType, step.RewardCurrencyIndex, step.RewardAmount)).join("<br>")],
  ]);

  // the emotes: the free ones, then the ones sold together
  const emotes = load("EmoticonBaseData");
  const freeEmotes = emotes.filter(emote => !emote.Lock), lockedEmotes = emotes.filter(emote => emote.Lock);
  const emoteGallery = gallery([...freeEmotes, ...lockedEmotes].map(emote => {
    const name = text(`EMOTICON_NAME_${padded(emote.Id, 4)}`);
    return `${picture(artPath(emotes, "Id", emote.Id), "md", name)}<br>${name}`;
  }), 72);

  // the snowball fight: what each size of snowball takes, and how slow each stage of snow makes you
  const { snow } = facts;
  const snowballTable = columnTable(snow.sizes, [
    ["Snowball", "r", (size, index) => number(index + 1)],
    ["Snowballs used", "r", ({ uses }) => number(uses)],
    ["Time to pack", "r", ({ uses }) => uses > 1 ? duration((uses - 1) * snow.packTime) : "none"],
    ["Snow on a hit", "r", ({ hit }) => number(hit)],
  ]);
  const snowStageTable = columnTable(snow.stages, [
    ["Stage", "r", (stage, index) => number(index + 1)],
    ["Snow on you", "r", ({ from }) => number(from)],
    ["Walking speed", "r", ({ speed }) => percent(speed)],
  ]);

  const fountainPicture = `_anims/${PICTURES}PopupPlaza/Plaza_Obj_Fountain_ani.webp`;
  return {
    infobox: infobox(text("PLAZA_TITLE"), picture(fountainPicture, "lg", gameText("PLAZA_FOUNTAIN_TITLE"))),
    name: text("PLAZA_TITLE"),
    effectTime: duration(timedCard.EffectDurationSeconds),

    fountainTitle: text("PLAZA_FOUNTAIN_TITLE"),
    throwCost: currencyCount(diamond, fountain.ConsumeAmount),
    dailyThrows: fountain.DailyCount,
    dailyAttemptsName: text("PLAZA_FOUNTAIN_TRY_COUNT"),
    savedDiamondName: text("PLAZA_FOUNTAIN_SAVED_DIAMOND"),
    winMessage: escapeHtml(plain("PLAZA_FOUNTAIN_WIN_MESSAGE").replace("{0}", "…").replace("{1}", "…")),
    luckyCoin: iconAndName(luckyCoin),
    fountainTable,
    totalWeight,

    tarotTitle: text("PLAZA_TAROT_TITLE"),
    astrologer: text("PLAZA_NPC_KOTA"),
    astrologerWord: escapeHtml(plain("PLAZA_NPC_KOTA_WORD")),
    cardCount: tarotCards.length,
    effectCount: tarotCards.filter(card => card.TarotEffectType && card.TarotEffectType !== REWARD_EFFECT).length,
    rewardCard: cardName(rewardCard),
    tarotCards: tarotGallery,

    questDelay: duration(sortBy(quests, "Id")[1].UnlockDelaySeconds),
    questTable,

    snowEvent: escapeHtml(QUEST_EVENTS[facts.snow.event].replace("event", "Event")),
    snowDrop: snow.drop,
    snowCarry: snow.carry,
    snowGround: duration(snow.groundTime),
    snowThaw: number(snow.thaw / snow.thawTime),
    snowBonfire: snow.bonfire,
    snowShake: snow.shake,
    snowballTable,
    snowStageTable,

    roomOne: escapeHtml(gameText("PLAZA_NAME").replace("{0}", "1")),
    roomTwo: escapeHtml(gameText("PLAZA_NAME").replace("{0}", "2")),
    clientMaxCount: rooms.ClientMaxCount,
    fullError: text("PLAZA_ERROR_FULL"),
    enterWait: duration(facts.enterWait),
    maxCount: rooms.MaxCount,
    chatNotice: text("PLAZA_CHAT_NOTICE"),
    statusText: text("PLAZA_DOING_SOMETHING_3"),
    megaphoneTip: text("PLAZA_MEGAPHONE_TIP"),
    loudspeaker: iconAndName(currency(facts.loudspeaker)),
    megaphoneCost: currencyCount(diamond, megaphone.ConsumeAmount),
    megaphoneDaily: megaphone.DailyCount,
    megaphoneCooldown: duration(megaphone.CooldownSeconds),
    megaphoneLength: facts.megaphoneLength,
    freeEmotes: freeEmotes.length,
    lockedEmotes: lockedEmotes.length,
    emotePrice: currencyCount(currency(emotePurchase.PurchaseType), emotePurchase.PurchasePrice),

    emoteGallery,
  };
}
