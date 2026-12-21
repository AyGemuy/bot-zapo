// @generated wudysoft-api — /api/tools/cek-host
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cek-host","name":"cek-host","versions":[1],"v":{"1":{"params":["domain"],"required":["domain"],"kind":"data","resp":["success","code","result"]}},"params":["domain"],"required":["domain"],"primary":"domain","image":null,"title":"Cek Host","kind":"data","resp":["success","code","result"]};

export default {
  name: "cek-host",
  aliases: ["cekhost"],
  description: "Cek Host (API tools) · 1 versi",
  example: "cek-host <domain> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
