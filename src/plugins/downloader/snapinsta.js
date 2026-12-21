// @generated wudysoft-api — /api/download/snap-insta
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/snap-insta","name":"snapinsta","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Snap Insta","kind":"data","resp":["success","error","output"]};

export default {
  name: "snapinsta",
  aliases: ["snap-insta"],
  description: "Snap Insta (API download)",
  example: "snapinsta <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
