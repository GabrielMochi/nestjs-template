import { randomInt } from 'node:crypto';
import { err, ok, type Result } from 'neverthrow';
import { InvalidAliasError } from './link.errors';

const PATTERN = /^[a-z0-9-]{3,32}$/;
const GENERATED_CHARACTERS = 'abcdefghijklmnopqrstuvwxyz0123456789';
const GENERATED_LENGTH = 7;

export class Alias {
  private constructor(readonly value: string) {}

  static create(input: string): Result<Alias, InvalidAliasError> {
    const value = input.toLowerCase();
    return PATTERN.test(value) ? ok(new Alias(value)) : err(new InvalidAliasError());
  }

  static generate(): Alias {
    const characters = Array.from({ length: GENERATED_LENGTH }, () =>
      GENERATED_CHARACTERS.charAt(randomInt(GENERATED_CHARACTERS.length)),
    );

    return new Alias(characters.join(''));
  }

  /** Rebuilds an alias that was already validated before it was stored. */
  static restore(value: string): Alias {
    return new Alias(value);
  }
}
