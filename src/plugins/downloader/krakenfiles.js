// @generated wudysoft-api — /api/download/kraken-files
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/kraken-files","name":"krakenfiles","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Kraken Files","kind":"data","resp":["metadata","download"]};

export default {
  name: "krakenfiles",
  aliases: ["kraken-files"],
  description: "Kraken Files (API download)",
  example: "krakenfiles <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
