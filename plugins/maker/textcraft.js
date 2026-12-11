// @generated wudysoft-api — /api/maker/textcraft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/textcraft",
  name: "textcraft",
  params: ["text", "text2", "text3"],
  required: [],
  primary: "text",
  image: null,
  title: "Textcraft"
};

export default {
  name: "textcraft",
  aliases: [],
  description: "Textcraft (API maker)",
  example: "textcraft <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
