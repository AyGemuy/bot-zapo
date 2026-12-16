// @generated wudysoft-api — /api/ai/imgupscaler
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imgupscaler",
  name: "imgupscaler",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Imgupscaler",
  kind: "text",
  resp: ["success", "message", "result", "job_id", "poll_data"]
};

export default {
  name: "imgupscaler",
  aliases: [],
  description: "Imgupscaler (API ai)",
  example: "imgupscaler",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
