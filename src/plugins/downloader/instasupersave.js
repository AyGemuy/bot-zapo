// @generated wudysoft-api — /api/download/insta-super-save
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/insta-super-save","name":"instasupersave","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Insta Super Save","kind":"data","resp":["success","error","output"]};

export default {
  name: "instasupersave",
  aliases: ["insta-super-save"],
  description: "Insta Super Save (API download)",
  example: "instasupersave <url>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
