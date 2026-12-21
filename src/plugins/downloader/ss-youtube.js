// @generated wudysoft-api — /api/download/ss-youtube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/ss-youtube","name":"ss-youtube","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Ss Youtube","kind":"data","resp":["success","error","output"]};

export default {
  name: "ss-youtube",
  aliases: ["ssyoutube"],
  description: "Ss Youtube (API download)",
  example: "ss-youtube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
