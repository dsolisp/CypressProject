import {
  context,
  diag,
  DiagConsoleLogger,
  DiagLogLevel,
  trace,
} from '@opentelemetry/api';
import { AsyncLocalStorageContextManager } from '@opentelemetry/context-async-hooks';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { BatchSpanProcessor, TracerProvider } from '@opentelemetry/sdk-trace';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { registerInstrumentations } from '@opentelemetry/instrumentation';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';

let configured = false;

function parseOtelHeaders(raw?: string): Record<string, string> {
  if (!raw) return {};
  return raw
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .reduce<Record<string, string>>((acc, part) => {
      const idx = part.indexOf('=');
      if (idx === -1) return acc;
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k) acc[k] = v;
      return acc;
    }, {});
}

/** Portfolio contract: shared-docs/docs/OTEL_TEST_RUN_ATTRIBUTES.md */
function testRunResourceAttributes(
  serviceName: string
): Record<string, string> {
  const attrs: Record<string, string> = { 'service.name': serviceName };
  const sha = process.env.GITHUB_SHA ?? process.env.GIT_SHA ?? '';
  if (sha) attrs['git.sha'] = sha;
  const suite = process.env.OTEL_TEST_SUITE ?? '';
  if (suite) attrs['test.suite'] = suite;
  return attrs;
}

export function configureTracing(serviceName: string) {
  if (configured) return;

  if (process.env.OTEL_DIAG === 'debug') {
    diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.DEBUG);
  }

  const endpoint = process.env.OTEL_EXPORTER_OTLP_ENDPOINT; // e.g. http://localhost:4318/v1/traces
  const spanProcessors = [];
  if (endpoint) {
    const headers = parseOtelHeaders(process.env.OTEL_EXPORTER_OTLP_HEADERS);
    spanProcessors.push(
      new BatchSpanProcessor(
        new OTLPTraceExporter({
          url: endpoint,
          headers: Object.keys(headers).length ? headers : undefined,
        })
      )
    );
  }

  context.setGlobalContextManager(new AsyncLocalStorageContextManager());

  const provider = new TracerProvider({
    resource: resourceFromAttributes(testRunResourceAttributes(serviceName)),
    spanProcessors,
  });
  trace.setGlobalTracerProvider(provider);

  registerInstrumentations({
    instrumentations: [new HttpInstrumentation()],
  });

  configured = true;
}

export function tracer() {
  return trace.getTracer('cypress');
}
