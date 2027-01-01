// @generated wudysoft-api — /api/tools/web/grabber
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/grabber","name":"web-grabber","params":["link"],"required":["link"],"primary":"link","image":null,"title":"Web Grabber","kind":"data","resp":["result"]};

export default {
  name: "web-grabber",
  aliases: ["webgrabber"],
  description: "Web Grabber (API tools)",
  example: "web-grabber <link>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
