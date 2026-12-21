// @generated wudysoft-api — /api/ai/book-witch
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/book-witch","name":"book-witch","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Book Witch","kind":"data","resp":["status","result"]};

export default {
  name: "book-witch",
  aliases: [],
  description: "Book Witch (API ai)",
  example: "book-witch <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
