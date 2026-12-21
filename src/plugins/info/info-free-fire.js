// @generated wudysoft-api — /api/info/free-fire
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/free-fire","name":"info-free-fire","params":["action","query","uid"],"required":["action"],"actions":["search","profile","stats","items"],"options":{"action":["search","profile","stats","items"]},"primary":"query","image":null,"title":"Free Fire","kind":"data","resp":["action","result"]};

export default {
  name: "info-free-fire",
  aliases: ["infofreefire"],
  description: "Free Fire (API info)",
  example: "info-free-fire <query>",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
