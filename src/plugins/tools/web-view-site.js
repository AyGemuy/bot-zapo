// @generated wudysoft-api — /api/tools/web/view-site (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/web/view-site","name":"web-view-site","params":["url","count"],"required":["url","count"],"primary":"url","image":null,"title":"Web View Site"};

export default {
  name: "web-view-site",
  aliases: ["webviewsite"],
  description: "Web View Site (API tools)",
  example: "web-view-site <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
