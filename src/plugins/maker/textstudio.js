// @generated wudysoft-api — /api/maker/text-studio
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text-studio","name":"textstudio","params":["action","query","url","text"],"required":[],"primary":"query","image":null,"title":"Text Studio","kind":"image","resp":["result"]};

export default {
  name: "textstudio",
  aliases: ["text-studio"],
  description: "Text Studio (API maker)",
  example: "textstudio <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
