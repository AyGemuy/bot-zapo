// @generated wudysoft-api — /api/tools/dewatermark
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/dewatermark",
  name: "dewatermark",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Dewatermark",
  kind: "data",
  resp: ["url", "error"]
};

export default {
  name: "dewatermark",
  aliases: [],
  description: "Dewatermark (API tools)",
  example: "dewatermark <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
