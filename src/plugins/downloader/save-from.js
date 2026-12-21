// @generated wudysoft-api — /api/download/save-from
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-from","name":"save-from","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Save From","kind":"data","resp":["success","error","output"]};

export default {
  name: "save-from",
  aliases: ["savefrom"],
  description: "Save From (API download)",
  example: "save-from <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
