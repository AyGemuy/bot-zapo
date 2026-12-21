// @generated wudysoft-api — /api/download/reta-tube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/reta-tube","name":"retatube","params":["url","host"],"required":[],"primary":"url","image":null,"title":"Reta Tube","kind":"data","resp":["success","data"]};

export default {
  name: "retatube",
  aliases: ["reta-tube"],
  description: "Reta Tube (API download)",
  example: "retatube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
