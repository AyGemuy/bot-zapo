// @generated wudysoft-api — /api/maker/text-studio
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text-studio","name":"text-studio","params":["action","query","url","text"],"required":[],"primary":"query","image":null,"title":"Text Studio","kind":"data","resp":["result"]};

export default {
  name: "text-studio",
  aliases: ["textstudio"],
  description: "Text Studio (API maker)",
  example: "text-studio <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
