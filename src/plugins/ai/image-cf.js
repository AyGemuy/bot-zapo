// @generated wudysoft-api — /api/ai/image/cf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/cf","name":"image-cf","params":["action","model","body","prompt","id","name"],"required":["action"],"actions":["run","generate","models","schema","tasks","authors","finetunes","get_finetune","create_finetune","update_finetune","public_finetunes"],"options":{"action":["run","generate","models","schema","tasks","authors","finetunes","get_finetune","create_finetune","update_finetune","public_finetunes"]},"primary":"prompt","image":null,"title":"Image Cf","resp":["status","action"]};

export default {
  name: "image-cf",
  aliases: ["imagecf"],
  description: "Image Cf (API ai)",
  example: "image-cf <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
