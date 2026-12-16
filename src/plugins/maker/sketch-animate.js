// @generated wudysoft-api — /api/maker/sketch-animate
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/sketch-animate",
  name: "sketch-animate",
  params: ["imageUrl"],
  required: ["imageUrl"],
  primary: null,
  image: "imageUrl",
  title: "Sketch Animate",
  kind: "text",
  resp: ["status", "model", "url", "message"]
};

export default {
  name: "sketch-animate",
  aliases: ["sketchanimate"],
  description: "Sketch Animate (API maker)",
  example: "sketch-animate",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
