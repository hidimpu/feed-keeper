import { FeedAdapter } from "./feedAdapter.js";

export class GoogleNewsAdapter extends FeedAdapter {
  constructor() {
    super("GoogleNews");
  }
  async publish(article) {
    return { ok: true, externalId: `gn-${article.id}` };
  }
}
