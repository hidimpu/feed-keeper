export class ComplianceEngine {
  constructor({ registry, pipelines }) {
    this.registry = registry;
    this.pipelines = pipelines; // map feed => descriptor
  }

  getSpecVersion(feed) {
    return this.pipelines[feed]?.specVersion || "unknown";
  }

  async run(feed, ctx) {
    const descriptor = this.pipelines[feed];
    if (!descriptor)
      throw new Error(`No pipeline configured for feed: ${feed}`);
    const compiled = this.registry.compilePipeline(descriptor);
    const result = await compiled.runAll(ctx);
    return { ...result, specVersion: compiled.specVersion };
  }
}
