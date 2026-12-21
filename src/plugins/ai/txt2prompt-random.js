// @generated wudysoft-api — /api/ai/txt-2-prompt/random (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt-2-prompt/random","name":"txt2prompt-random","versions":[1,2],"v":{"1":{"params":[],"required":[],"method":"get"},"2":{"params":[],"required":[],"method":"get"}},"params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Txt 2 Prompt Random"};

export default {
  name: "txt2prompt-random",
  aliases: ["txt2promptrandom","txt-2-prompt-random"],
  description: "Txt 2 Prompt Random (API ai) · 2 versi",
  example: "txt2prompt-random --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
