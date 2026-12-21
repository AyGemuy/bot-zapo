// @generated wudysoft-api — /api/maker/text/blue-archive
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text/blue-archive","name":"text-blue-archive","params":[],"required":[],"primary":null,"image":null,"title":"Text Blue Archive","kind":"image"};

export default {
  name: "text-blue-archive",
  aliases: ["textbluearchive"],
  description: "Text Blue Archive (API maker)",
  example: "text-blue-archive",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
