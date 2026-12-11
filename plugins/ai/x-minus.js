// @generated wudysoft-api — /api/ai/x-minus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/x-minus",
  name: "x-minus",
  params: ["input"],
  required: ["input"],
  primary: "input",
  image: null,
  title: "X Minus",
  kind: "audio",
  resp: ["vocal", "music"]
};

export default {
  name: "x-minus",
  aliases: ["xminus"],
  description: "X Minus (API ai)",
  example: "x-minus <input>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
