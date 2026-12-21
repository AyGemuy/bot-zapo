// @generated wudysoft-api — /api/ai/image/emoji-keyboard
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/emoji-keyboard","name":"image-emoji-keyboard","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Emoji Keyboard","kind":"data","resp":["uid","requestId","job","result"]};

export default {
  name: "image-emoji-keyboard",
  aliases: ["imageemojikeyboard"],
  description: "Image Emoji Keyboard (API ai)",
  example: "image-emoji-keyboard <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
