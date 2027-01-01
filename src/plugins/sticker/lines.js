// @generated wudysoft-api — /api/sticker/lines
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/lines","name":"lines","versions":[1,2,3],"params":["query","offset","limit","url","platform"],"required":[],"primary":"query","image":null,"title":"Lines","kind":"image","resp":["message","packName","author","priceDetails","stickers","id","mode","isAnim","isPopup","total","images"]};

export default {
  name: "lines",
  aliases: [],
  description: "Lines (API sticker) · 3 versi",
  example: "lines <query> --v 3",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
