export class FeedAdapter {
  constructor(name) {
    this.name = name;
  }
  // eslint-disable-next-line no-unused-vars
  async publish(article) {
    throw new Error("publish() not implemented");
  }
}
