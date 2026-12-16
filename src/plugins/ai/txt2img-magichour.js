// @generated wudysoft-api — /api/ai/txt2img/magichour
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/magichour",
  name: "txt2img-magichour",
  params: ["action"],
  required: ["action"],
  actions: [
    "txt2img",
    "txt2img_status",
    "txt2vid",
    "txt2vid_status",
    "img2vid",
    "img2vid_status",
    "upload"
  ],
  primary: null,
  image: null,
  title: "Txt2img Magichour",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "txt2img-magichour",
  aliases: ["txt2imgmagichour"],
  description: "Txt2img Magichour (API ai)",
  example: "txt2img-magichour",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
