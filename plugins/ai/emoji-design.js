// @generated wudysoft-api — /api/ai/emoji-design
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/emoji-design",
  name: "emoji-design",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Emoji Design",
  kind: "data",
  resp: ["result", "state"]
};

export default {
  name: "emoji-design",
  aliases: ["emojidesign"],
  description: "Emoji Design (API ai)",
  example: "emoji-design",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
