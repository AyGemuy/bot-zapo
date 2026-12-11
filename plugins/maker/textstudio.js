// @generated wudysoft-api — /api/maker/textstudio
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/textstudio",
  name: "textstudio",
  params: ["action", "query", "url", "text"],
  required: [],
  primary: "query",
  image: null,
  title: "Textstudio",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "textstudio",
  aliases: [],
  description: "Textstudio (API maker)",
  example: "textstudio <query>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
