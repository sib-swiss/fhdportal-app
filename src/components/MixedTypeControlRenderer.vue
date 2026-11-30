<template>
    <control-wrapper
        v-bind="controlWrapper"
        :styles="styles"
        :isFocused="isFocused"
        :appliedOptions="appliedOptions"
    >
        <v-text-field
            v-disabled-icon-focus
            :id="control.id + '-input'"
            :class="styles.control.input"
            :disabled="!control.enabled"
            :autofocus="appliedOptions.focus"
            :placeholder="appliedOptions.placeholder"
            :label="computedLabel"
            :hint="control.description"
            :persistent-hint="persistentHint()"
            :required="control.required"
            :error-messages="control.errors"
            :model-value="inputValue"
            :clearable="control.enabled"
            v-bind="vuetifyProps('v-text-field')"
            @update:model-value="onInputChange"
            @focus="handleFocus"
            @blur="handleBlur"
        />
    </control-wrapper>
</template>

<script lang="ts">
import { type ControlElement } from '@jsonforms/core'
import { rendererProps, useJsonFormsControl, type RendererProps } from '@jsonforms/vue'
import { defineComponent, ref } from 'vue'
import { VTextField } from 'vuetify/components'
import { useVuetifyControl, ControlWrapper, DisabledIconFocus } from '@jsonforms/vue-vuetify'
import { parseMixedValue } from '@/utils/mixedValue.js'

// A field that accepts text or a number (the value of an extra attribute). What is typed is stored as
// a number when it is one, as text otherwise, and as no value when the field is empty. The typed text is
// kept as it is displayed ("1.0" stays "1.0"), only the stored value is converted.
const controlRenderer = defineComponent({
    name: 'mixed-type-control-renderer',
    components: { ControlWrapper, VTextField },
    directives: { DisabledIconFocus },
    props: { ...rendererProps<ControlElement>() },
    setup(props: RendererProps<ControlElement>) {
        const adaptValue = (value: any) =>
            value === null || value === undefined ? undefined : value
        const input = useVuetifyControl(useJsonFormsControl(props), adaptValue)
        const data = input.control.value.data
        const inputValue = ref(data !== undefined && data !== null ? String(data) : '')
        return { ...input, inputValue }
    },
    computed: {
        types(): string[] {
            const type = this.control.schema.type
            return Array.isArray(type) ? (type as string[]) : [String(type)]
        }
    },
    watch: {
        // the value changed from outside (another row loaded, form reset): show it,
        // unless it is what the typed text already stands for
        'control.data'(newVal) {
            const stored = parseMixedValue(this.inputValue, this.types)
            if (newVal !== stored) {
                this.inputValue = newVal !== undefined && newVal !== null ? String(newVal) : ''
            }
        }
    },
    methods: {
        onInputChange(raw: string | null | undefined) {
            this.inputValue = raw ?? ''
            this.onChange(parseMixedValue(this.inputValue, this.types))
        }
    }
})

export default controlRenderer
</script>
