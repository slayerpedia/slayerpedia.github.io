// The Gift Codes' values (gift-codes.md writes the words): the codes typed in the chat, what each gives and until when.
export default function (helpers) {
  const { text, day, infobox, picture, columnTable, noWrap, load, currency, reward } = helpers;
  const gifts = load("CouponBaseData");
  const codes = load("CouponChatData").map(row => ({ code: row.Chat,
    gift: gifts.find(gift => gift.TypeIndex === row.TypeIndex) }));

  const codeTable = columnTable(codes, [
    ["Code", ({ code }) => noWrap(`<b>${code}</b>`)],
    ["Gives", ({ gift }) =>
      gift.RewardType.map((type, index) => reward(type, gift.RewardIndex[index], gift.RewardAmount[index])).join(", ")],
    ["Works until", ({ gift }) => day(gift.EndTime.slice(0, "2099-06-19".length))],
  ]);
  const { icon, name } = currency(codes[0].gift.RewardType[0]);
  return {
    infobox: infobox("Gift Codes", picture(icon, "lg", name)),
    codeTable,
    usedText: text("COUPON_ERROR_ALREADY_USED"),
    expiredText: text("COUPON_ERROR_EXPIRED"),
  };
}
