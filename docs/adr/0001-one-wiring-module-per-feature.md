# One wiring module per feature, outside presentation

Each feature has one Nest module in `src/modules/<feature>/` that connects its use cases to infrastructure adapters. HTTP modules import that module, and `presentation` never imports `infrastructure`.

We first let the `*.module.ts` files in `presentation` do the wiring, which avoids an extra top-level folder. We dropped that because every other entry point, such as a queue consumer, would repeat the wiring, and each feature could create its own copy of a shared adapter and open its own connection. The only feature built that way also ended up importing infrastructure from `core`.
