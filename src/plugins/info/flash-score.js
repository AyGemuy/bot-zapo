// @generated wudysoft-api — /api/info/flash-score (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/flash-score","name":"flash-score","params":["action","id"],"required":["action"],"actions":["feed","detail"],"options":{"action":["feed","detail"]},"primary":"id","image":null,"title":"Flash Score"};

export default {
  name: "flash-score",
  aliases: ["flashscore"],
  description: "Flash Score (API info)",
  example: "flash-score <id>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
