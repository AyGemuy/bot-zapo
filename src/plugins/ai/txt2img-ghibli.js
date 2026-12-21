// @generated wudysoft-api — /api/ai/txt2img/ghibli (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/ghibli","name":"txt2img-ghibli","versions":[1,2,3,4,5],"v":{"1":{"params":["prompt"],"required":["prompt"]},"2":{"params":["prompt"],"required":["prompt"]},"3":{"params":["prompt"],"required":["prompt"]},"4":{"params":["prompt"],"required":["prompt"]},"5":{"params":["prompt"],"required":["prompt"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Ghibli"};

export default {
  name: "txt2img-ghibli",
  aliases: ["txt2imgghibli"],
  description: "Txt2img Ghibli (API ai) · 5 versi",
  example: "txt2img-ghibli <prompt> --v 5",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
