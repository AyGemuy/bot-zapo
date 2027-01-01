// @generated wudysoft-api — /api/tools/ilovepdf (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/ilovepdf","name":"ilovepdf","params":["action","url","raw"],"required":["action"],"actions":["merge","split","compress","pdf_to_word","pdf_to_ppt","pdf_to_excel","word_to_pdf","ppt_to_pdf","excel_to_pdf","pdf_to_jpg","extract_images","jpg_to_pdf","pdfa","page_numbers","pdf_to_markdown","organize","watermark","remove_pages","ocr","rotate","protect","unlock","html_to_pdf","office_to_pdf","summarize","translate","run_tool","tools","app_info"],"options":{"action":["merge","split","compress","pdf_to_word","pdf_to_ppt","pdf_to_excel","word_to_pdf","ppt_to_pdf","excel_to_pdf","pdf_to_jpg","extract_images","jpg_to_pdf","pdfa","page_numbers","pdf_to_markdown","organize","watermark","remove_pages","ocr","rotate","protect","unlock","html_to_pdf","office_to_pdf","summarize","translate","run_tool","tools","app_info"]},"primary":"url","image":null,"title":"Ilovepdf","resp":["action"]};

export default {
  name: "ilovepdf",
  aliases: [],
  description: "Ilovepdf (API tools)",
  example: "ilovepdf <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
