// @generated wudysoft-api — /api/sticker/telegram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/telegram","name":"sticker-telegram","versions":[1,2,3,4,5,6,7],"params":["query","url","action","id"],"required":[],"actions":["search","download"],"options":{"action":["search","download"]},"primary":"query","image":null,"title":"Telegram","kind":"data","resp":["total","count","result"]};

export default {
  name: "sticker-telegram",
  aliases: ["stickertelegram"],
  description: "Telegram (API sticker) · 7 versi",
  example: "sticker-telegram <query> --v 7",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
