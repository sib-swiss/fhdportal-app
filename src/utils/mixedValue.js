// Conversion of what a user types into a field whose schema type is a union of string and numbers
// (for example the value of an extra attribute: ["string", "integer", "number"]).
//
// An empty input means "no value" (undefined), never an empty string: an empty string is a string, and
// it would stay one after the user types a number. A decimal or integer written as such becomes a number;
// everything else stays a string, including numbers with a leading zero (identifiers like 007) and integers
// too large to be represented exactly.

const INTEGER = /^[+-]?\d+$/
const DECIMAL = /^[+-]?\d+[.]\d+([eE][+-]?\d+)?$|^[+-]?\d+([eE][+-]?\d+)$/
const LEADING_ZERO = /^[+-]?0\d/

export function parseMixedValue(raw, types = ['string', 'integer', 'number']) {
    if (raw === undefined || raw === null) return undefined
    const text = String(raw)
    if (text.trim() === '') return undefined
    const canBeString = types.includes('string')
    const canBeInteger = types.includes('integer') || types.includes('number')
    const canBeDecimal = types.includes('number')
    if (!LEADING_ZERO.test(text)) {
        if (canBeInteger && INTEGER.test(text)) {
            const n = Number(text)
            if (Number.isSafeInteger(n)) return n
        } else if (canBeDecimal && DECIMAL.test(text)) {
            const n = Number(text)
            if (Number.isFinite(n)) return n
        }
    }
    return canBeString ? text : undefined
}

// A required value is missing when it is absent, null, blank text or an empty list.
// The numbers 0, and false, are values.
export function isMissingValue(value) {
    if (value === undefined || value === null) return true
    if (typeof value === 'string') return value.trim() === ''
    if (Array.isArray(value)) return value.length === 0
    return false
}
