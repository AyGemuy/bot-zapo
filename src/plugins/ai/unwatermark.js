// @generated wudysoft-api — /api/ai/unwatermark (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/unwatermark",
  name: "unwatermark",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Unwatermark",
  resp: ["success", "error", "code"]
};

export default {
  name: "unwatermark",
  aliases: [],
  description: "Unwatermark (API ai)",
  example: "unwatermark",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
