// @generated wudysoft-api — /api/ai/magic-studio
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/magic-studio","name":"magicstudio","params":["action","url","prompt"],"required":[],"actions":["erase","bg","art","convert"],"primary":"prompt","image":null,"title":"Magic Studio","kind":"image"};

export default {
  name: "magicstudio",
  aliases: ["magic-studio"],
  description: "Magic Studio (API ai)",
  example: "magicstudio <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
