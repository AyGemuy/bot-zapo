// @generated wudysoft-api — /api/ai/free-key/overchat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/free-key/overchat",
  name: "free-key-overchat",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Free Key Overchat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "free-key-overchat",
  aliases: ["freekeyoverchat"],
  description: "Free Key Overchat (API ai)",
  example: "free-key-overchat",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
