// @generated wudysoft-api — /api/ai/home-planner (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/home-planner",
  name: "home-planner",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Home Planner",
  resp: ["ok", "error"]
};

export default {
  name: "home-planner",
  aliases: ["homeplanner"],
  description: "Home Planner (API ai)",
  example: "home-planner",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
