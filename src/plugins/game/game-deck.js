// @generated wudysoft-api — /api/game/deck (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"game/deck","name":"game-deck","params":["action","gameId","customId"],"required":[],"primary":null,"image":null,"title":"Deck","kind":"text","resp":["message","gameId","status","createdAt","updatedAt","playerHand","playerScore","dealerVisibleCard","dealerVisibleCardValue","winner","dealerHand","dealerScore"]};

export default {
  name: "game-deck",
  aliases: ["gamedeck"],
  description: "Deck (API game)",
  example: "game-deck",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
