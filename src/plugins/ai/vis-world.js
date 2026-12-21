// @generated wudysoft-api — /api/ai/vis-world (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vis-world","name":"vis-world","params":["action","prompt"],"required":["action"],"actions":["txt2img","txt2vid"],"options":{"action":["txt2img","txt2vid"]},"primary":"prompt","image":null,"title":"Vis World"};

export default {
  name: "vis-world",
  aliases: ["visworld"],
  description: "Vis World (API ai)",
  example: "vis-world <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
