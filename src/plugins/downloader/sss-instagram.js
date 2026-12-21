// @generated wudysoft-api — /api/download/sss-instagram
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/sss-instagram","name":"sss-instagram","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Sss Instagram","kind":"data","resp":["success","error","output"]};

export default {
  name: "sss-instagram",
  aliases: ["sssinstagram"],
  description: "Sss Instagram (API download)",
  example: "sss-instagram <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
