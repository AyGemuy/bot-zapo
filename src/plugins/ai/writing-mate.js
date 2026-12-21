// @generated wudysoft-api — /api/ai/writing-mate
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/writing-mate","name":"writing-mate","params":["imageUrl","prompt"],"required":["imageUrl"],"primary":"prompt","image":"imageUrl","title":"Writing Mate","kind":"data","resp":["result"]};

export default {
  name: "writing-mate",
  aliases: ["writingmate"],
  description: "Writing Mate (API ai)",
  example: "writing-mate <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
