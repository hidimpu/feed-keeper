import { FeedAdapter } from "./feedAdapter.js";

export class MSNAdapter extends FeedAdapter {
  constructor() {
    super("MSN");
  }
  async publish(article) {
    // Demo: pretend to POST to MSN API. In reality, call network client here.
    return { ok: true, externalId: `msn-${article.id}` };
  }
}
