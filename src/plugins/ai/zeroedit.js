// @generated wudysoft-api — /api/ai/zeroedit (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zeroedit",
  name: "zeroedit",
  params: ["action"],
  required: ["action"],
  actions: ["register", "generate", "credit", "list_key", "del_key"],
  primary: null,
  image: null,
  title: "Zeroedit"
};

export default {
  name: "zeroedit",
  aliases: [],
  description: "Zeroedit (API ai)",
  example: "zeroedit",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
