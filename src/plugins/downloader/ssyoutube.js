// @generated wudysoft-api — /api/download/ss-youtube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/ss-youtube","name":"ssyoutube","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Ss Youtube","kind":"data","resp":["success","error","output"]};

export default {
  name: "ssyoutube",
  aliases: ["ss-youtube"],
  description: "Ss Youtube (API download)",
  example: "ssyoutube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
