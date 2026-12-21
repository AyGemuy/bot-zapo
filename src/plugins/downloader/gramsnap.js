// @generated wudysoft-api — /api/download/gram-snap
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/gram-snap","name":"gramsnap","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Gram Snap","kind":"data","resp":["success","error","output"]};

export default {
  name: "gramsnap",
  aliases: ["gram-snap"],
  description: "Gram Snap (API download)",
  example: "gramsnap <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
