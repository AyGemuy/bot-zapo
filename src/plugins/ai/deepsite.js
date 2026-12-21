// @generated wudysoft-api — /api/ai/deep-site (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/deep-site","name":"deepsite","versions":[1,2],"v":{"1":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["success","result","raw","error","message"]},"2":{"params":["prompt"],"required":["prompt"],"kind":"text","resp":["message","raw","error"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Deep Site","kind":"text","resp":["message","raw","error"]};

export default {
  name: "deepsite",
  aliases: ["deep-site"],
  description: "Deep Site (API ai) · 2 versi",
  example: "deepsite <prompt> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
