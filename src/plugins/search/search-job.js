// @generated wudysoft-api — /api/search/job (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/job","name":"search-job","versions":[1,2,3],"v":{"1":{"params":["action","query","id"],"required":["action"],"actions":["search","detail"]},"2":{"params":["action","query","id"],"required":["action"],"actions":["search","detail"]},"3":{"params":["query"],"required":["query"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Job"};

export default {
  name: "search-job",
  aliases: ["searchjob"],
  description: "Job (API search) · 3 versi",
  example: "search-job <query> --v 3",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
