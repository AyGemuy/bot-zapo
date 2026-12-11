// @generated wudysoft-api — /api/download/savefrom
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "download/savefrom",
  name: "savefrom",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Savefrom",
  kind: "data",
  resp: ["success", "error", "output"]
};

export default {
  name: "savefrom",
  aliases: [],
  description: "Savefrom (API download)",
  example: "savefrom <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
