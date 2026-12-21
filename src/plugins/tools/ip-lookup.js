// @generated wudysoft-api — /api/tools/ip-lookup (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ip-lookup","name":"ip-lookup","versions":[1],"v":{"1":{"params":["ip"],"required":["ip"],"resp":["share_link","processed_at","status","msg"]}},"params":["ip"],"required":["ip"],"primary":"ip","image":null,"title":"Ip Lookup","resp":["share_link","processed_at","status","msg"]};

export default {
  name: "ip-lookup",
  aliases: ["iplookup"],
  description: "Ip Lookup (API tools) · 1 versi",
  example: "ip-lookup <ip> --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
