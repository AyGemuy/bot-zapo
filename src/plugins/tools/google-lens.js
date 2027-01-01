// @generated wudysoft-api — /api/tools/google-lens (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/google-lens","name":"google-lens","params":["action","url","hl","filename","image","img"],"required":["action"],"actions":["search","ocr","tab"],"options":{"action":["search","ocr","tab"]},"primary":"url","image":"image","title":"Google Lens","resp":["action"]};

export default {
  name: "google-lens",
  aliases: ["googlelens"],
  description: "Google Lens (API tools)",
  example: "google-lens <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
