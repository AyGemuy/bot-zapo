// @generated wudysoft-api — /api/apps/modyolo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/modyolo",
  name: "modyolo",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Modyolo"
};

export default {
  name: "modyolo",
  aliases: [],
  description: "Modyolo (API apps)",
  example: "modyolo <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
