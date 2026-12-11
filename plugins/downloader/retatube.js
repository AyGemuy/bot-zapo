// @generated wudysoft-api — /api/download/retatube
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/retatube",
  name: "retatube",
  params: ["url", "host"],
  required: [],
  primary: "url",
  image: null,
  title: "Retatube",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "retatube",
  aliases: [],
  description: "Retatube (API download)",
  example: "retatube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
