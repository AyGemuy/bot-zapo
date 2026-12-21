// @generated wudysoft-api — /api/download/save-from
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/save-from","name":"savefrom","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Save From","kind":"data","resp":["success","error","output"]};

export default {
  name: "savefrom",
  aliases: ["save-from"],
  description: "Save From (API download)",
  example: "savefrom <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
