import { rankWith, schemaMatches } from '@jsonforms/core'

// A property whose type is a union of string and numbers, for example the value of an extra attribute.
// Rank 25: above the generic renderer of the form library for union types (MixedRenderer, rank 20), which
// shows a selector of the type before the value, and above the numeric renderer (2), which only knows
// "number" or "integer" and cannot give a string back.
export default rankWith(
    25,
    schemaMatches((schema) => {
        const type = schema.type
        return (
            Array.isArray(type) &&
            type.includes('string') &&
            (type.includes('number') || type.includes('integer'))
        )
    })
)
