# Results for expected failures, exceptions for everything else

Failures a caller should handle, such as a missing record or an unavailable database, are returned as a neverthrow `Result` or `ResultAsync` from the domain, ports, use cases and adapters. Invalid configuration at startup, programming mistakes and Nest's own exceptions still throw.

Nest's convention is to throw an `HttpException` from anywhere. We chose results because they put every expected failure in the type signature and keep HTTP out of `core`. The cost is an extra library to learn, and a `Result` must be unwrapped in exactly one place in `presentation`, because returning one from a controller would send it to the client as a normal response.
