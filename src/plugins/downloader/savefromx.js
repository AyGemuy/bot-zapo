// @generated wudysoft-api — /api/download/save-from-x
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-from-x","name":"savefromx","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Save From X","kind":"data","resp":["success","error","output"]};

export default {
  name: "savefromx",
  aliases: ["save-from-x"],
  description: "Save From X (API download)",
  example: "savefromx <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
