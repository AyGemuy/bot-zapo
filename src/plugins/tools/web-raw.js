// @generated wudysoft-api — /api/tools/web/raw
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/raw","name":"web-raw","params":["url"],"required":[],"primary":"url","image":null,"title":"Web Raw","kind":"data","resp":["data"]};

export default {
  name: "web-raw",
  aliases: ["webraw"],
  description: "Web Raw (API tools)",
  example: "web-raw <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
