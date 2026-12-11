// @generated wudysoft-api — /api/tools/ezgif (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ezgif",
  name: "tools-ezgif",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ezgif",
  resp: ["success", "error", "timestamp"]
};

export default {
  name: "tools-ezgif",
  aliases: ["toolsezgif"],
  description: "Ezgif (API tools)",
  example: "tools-ezgif",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
