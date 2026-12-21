// @generated wudysoft-api — /api/download/snap-save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snap-save","name":"snap-save","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snap Save","kind":"data","resp":["status","code","result"]};

export default {
  name: "snap-save",
  aliases: ["snapsave"],
  description: "Snap Save (API download)",
  example: "snap-save <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
