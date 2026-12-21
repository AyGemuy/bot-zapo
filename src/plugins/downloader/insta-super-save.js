// @generated wudysoft-api — /api/download/insta-super-save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/insta-super-save","name":"insta-super-save","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Insta Super Save","kind":"data","resp":["success","error","output"]};

export default {
  name: "insta-super-save",
  aliases: ["instasupersave"],
  description: "Insta Super Save (API download)",
  example: "insta-super-save <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
