// @generated wudysoft-api — /api/download/save-from-x
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-from-x","name":"save-from-x","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Save From X","kind":"data","resp":["success","error","output"]};

export default {
  name: "save-from-x",
  aliases: ["savefromx"],
  description: "Save From X (API download)",
  example: "save-from-x <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
