// @generated wudysoft-api — /api/download/insta-super-save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/insta-super-save","name":"download-insta-super-save","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Insta Super Save","kind":"data","resp":["success","error","output"]};

export default {
  name: "download-insta-super-save",
  aliases: ["downloadinstasupersave"],
  description: "Insta Super Save (API download)",
  example: "download-insta-super-save <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
