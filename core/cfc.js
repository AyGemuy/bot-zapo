// CFC membangun bundel riwayat grup dengan pesan buatan yang seolah dikirim anggota lain.
// Fitur ini tidak dimigrasikan ke zapo-js.
const NOT_SUPPORTED = "CFC tidak dimigrasikan ke zapo-js: fitur memalsukan riwayat pesan anggota grup dinonaktifkan.";
export class CFC {
  constructor(sock) {
    if (!sock) throw new Error("sock wajib diisi");
    this.sock = sock;
  }
  builder() { throw new Error(NOT_SUPPORTED); }
  async send() { throw new Error(NOT_SUPPORTED); }
}
export class CFCBuilder {
  constructor() { throw new Error(NOT_SUPPORTED); }
}
