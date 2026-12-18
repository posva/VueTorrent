import { defineParamParser } from 'vue-router/experimental'

/** Unknown values give `null` instead of a miss, so the page still matches and shows its default tab. */
export function defineLenientEnumParser<T extends string>(values: readonly T[]) {
  return defineParamParser<T | null>({
    get: value => ((values as readonly string[]).includes(value) ? (value as T) : null),
    set: value => String(value),
  })
}
