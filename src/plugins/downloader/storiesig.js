// @generated wudysoft-api — /api/download/stories-ig
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/stories-ig","name":"storiesig","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Stories Ig","kind":"data","resp":["success","error","output"]};

export default {
  name: "storiesig",
  aliases: ["stories-ig"],
  description: "Stories Ig (API download)",
  example: "storiesig <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
