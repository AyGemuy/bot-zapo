// @generated wudysoft-api — /api/ai/portraitart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/portraitart","name":"ai-portraitart","params":["action","url","style","cookie","image","img","raw"],"required":["action"],"actions":["generate","upload","submit","status","styles"],"options":{"action":["generate","upload","submit","status","styles"]},"primary":"url","image":"image","title":"Portraitart","resp":["action"]};

export default {
  name: "ai-portraitart",
  aliases: ["aiportraitart"],
  description: "Portraitart (API ai)",
  example: "ai-portraitart <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
