// @generated wudysoft-api — /api/tools/spam-ngl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/spam-ngl","name":"spam-ngl","params":["username","message","count","name"],"required":["username","message"],"primary":"username","image":null,"title":"Spam Ngl","kind":"text","resp":["success","message"]};

export default {
  name: "spam-ngl",
  aliases: ["spamngl"],
  description: "Spam Ngl (API tools)",
  example: "spam-ngl <username>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
