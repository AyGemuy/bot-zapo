// @generated wudysoft-api — /api/tools/web/down4ever
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/down4ever","name":"web-down4ever","params":["url"],"required":["link"],"primary":"url","image":null,"title":"Web Down4ever","kind":"data","resp":["success","data"]};

export default {
  name: "web-down4ever",
  aliases: ["webdown4ever"],
  description: "Web Down4ever (API tools)",
  example: "web-down4ever <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
