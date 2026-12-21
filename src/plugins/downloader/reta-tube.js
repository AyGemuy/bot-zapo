// @generated wudysoft-api — /api/download/reta-tube
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/reta-tube","name":"reta-tube","params":["url","host"],"required":["vidLink"],"primary":"url","image":null,"title":"Reta Tube","kind":"data","resp":["success","data"]};

export default {
  name: "reta-tube",
  aliases: ["retatube"],
  description: "Reta Tube (API download)",
  example: "reta-tube <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
