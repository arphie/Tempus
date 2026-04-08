export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { NodeSDK } = await import("@opentelemetry/sdk-node");

    // Add your app own processes here existing configuration
    const sdkConfig = {
      spanProcessors: [] as any[],
      logRecordProcessors: [] as any[],
    };

    // Conditionally add Tidewave processors in development
    if (process.env.NODE_ENV === "development") {
      const { TidewaveSpanProcessor, TidewaveLogRecordProcessor } = await import(
        "tidewave/next-js/instrumentation"
      );

      sdkConfig.spanProcessors.push(new TidewaveSpanProcessor());
      sdkConfig.logRecordProcessors.push(new TidewaveLogRecordProcessor());
    }

    const sdk = new NodeSDK(sdkConfig);
    sdk.start();
  }
}
