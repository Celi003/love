<template>
  <div class="space-y-2">
    <label v-if="label" :for="inputId" class="block text-sm font-medium">
      {{ label }}
      <span v-if="required" class="text-magenta">*</span>
    </label>

    <component
      :is="type === 'textarea' ? 'textarea' : 'input'"
      :id="inputId"
      :type="type === 'textarea' ? undefined : type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :maxlength="maxLength"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :class="[
        'input-field w-full',
        { 'resize-none': type === 'textarea' },
        error ? 'border-red-500 focus:border-red-500' : ''
      ]"
      :rows="rows"
      @input="handleInput"
    />

    <div class="flex justify-between items-center">
      <span v-if="error" :id="`${inputId}-error`" class="text-red-500 text-sm" role="alert">
        {{ error }}
      </span>
      <span
        v-if="maxLength && showCounter"
        :id="`${inputId}-counter`"
        class="text-gray-400 text-sm ml-auto"
      >
        {{ characterCount }}/{{ maxLength }}
      </span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'text'
  },
  placeholder: {
    type: String,
    default: ''
  },
  required: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  error: {
    type: String,
    default: ''
  },
  maxLength: {
    type: Number,
    default: null
  },
  showCounter: {
    type: Boolean,
    default: false
  },
  rows: {
    type: Number,
    default: 4
  }
})

const emit = defineEmits(['update:modelValue'])

// `substr` est déprécié ; useId n'existe pas en Vue 3.4 → compteur local.
let uidCounter = 0
const inputId = ref(`input-${++uidCounter}-${Math.random().toString(36).slice(2, 9)}`)

const characterCount = computed(() => {
  return props.modelValue ? props.modelValue.toString().length : 0
})

const describedBy = computed(() => {
  const ids = []
  if (props.error) ids.push(`${inputId.value}-error`)
  if (props.maxLength && props.showCounter) ids.push(`${inputId.value}-counter`)
  return ids.length ? ids.join(' ') : undefined
})

function handleInput(event) {
  emit('update:modelValue', event.target.value)
}
</script>
