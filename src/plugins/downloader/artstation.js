// @generated wudysoft-api — /api/download/artstation
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/artstation","name":"artstation","versions":[1],"v":{"1":{"params":["url"],"required":["url"],"kind":"data","resp":["result"]}},"params":["url"],"required":["url"],"primary":"url","image":null,"title":"Artstation","kind":"data","resp":["result"]};

export default {
  name: "artstation",
  aliases: [],
  description: "Artstation (API download) · 1 versi",
  example: "artstation <url> --v 1",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
