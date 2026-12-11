// @generated wudysoft-api — /api/ai/julius
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/julius",
  name: "julius",
  params: [
    "message",
    "provider",
    "chat_mode",
    "client_version",
    "theme",
    "new_images",
    "new_attachments",
    "dataframe_format",
    "selectedModels"
  ],
  required: [],
  primary: "message",
  image: null,
  title: "Julius",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "julius",
  aliases: [],
  description: "Julius (API ai)",
  example: "julius <message>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
