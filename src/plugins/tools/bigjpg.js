// @generated wudysoft-api — /api/tools/bigjpg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/bigjpg","name":"bigjpg","params":["url","x2","style","noise","action","raw"],"required":["url"],"primary":"url","image":null,"title":"Bigjpg"};

export default {
  name: "bigjpg",
  aliases: [],
  description: "Bigjpg (API tools)",
  example: "bigjpg <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
