<script setup lang="ts">
import { object, string, type InferType, ref as yupRef } from 'yup'
import {consola} from "consola";

const supabase = useSupabaseClient()
const emit = defineEmits(['email-not-verified'])

const error = ref<string | undefined>(undefined)

type Schema = InferType<typeof schema>

const state = reactive<{
  email: string | undefined
  username: string | undefined
  password: string | undefined,
  confirmPassword: string | undefined
}>({
  email: undefined,
  username: undefined,
  password: undefined,
  confirmPassword: undefined
})

const schema = object({
  email: string()
    .email('Invalid email')
    .required('Required'),
  password: string()
    .min(8, 'Must be at least 8 characters')
    .max(32, 'Character limit reached')
    .matches(/(?=.*[a-z])/, "Must have at least one lowercase letter")
    .matches(/(?=.*[A-Z])/, "Must be at least one uppercase letter")
    .matches(/(?=.*\d)/, "Must be at least one number")
    .matches(/^[^ ]+$/, "Password cannot contain spaces")
    .required('Required'),
  confirmPassword: string()
    .oneOf([yupRef('password')], 'Passwords must match')
    .required('Required')
})

async function register () {
  if (state.password !== state.confirmPassword) {
    error.value = "Passwords do not match"
    return
  }

  const auth = await supabase.auth.signUp({
    email: state.email ?? '',
    password: state.password ?? '',
    options: {
      emailRedirectTo: window.location.origin + '/setup',
      data: {
        setupAcc: false
      }
    }
  })

  console.info("Auth response", auth)

  if (auth.data.user && !auth.data.session) {
    emit('email-not-verified', auth.data.user)
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="register-form" @submit="register" ref="form">
    <div v-if="error" class="error">
      {{ error }}
    </div>

    <UFormGroup label="Email" name="email" required>
      <UInput v-model="state.email" autocomplete="email" />
    </UFormGroup>

    <UFormGroup label="Password" name="password" required>
      <UInput v-model="state.password" type="password" autocomplete="new-password" />
    </UFormGroup>

    <UFormGroup label="Confirm Password" name="confirmPassword" eager-validation required>
      <UInput v-model="state.confirmPassword" type="password" autocomplete="new-password" />
    </UFormGroup>

    <UButton type="submit">
      Register
    </UButton>
  </UForm>
</template>

<style scoped>
.register-form {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
  gap: 10px;

  form {
    width: 300px;
  }

  button {
    margin-top: 1rem;
  }

  input {
    width: 100%;
  }

  label {
    display: block;
    margin-bottom: 0.5rem;
  }
}

.error {
  color: rgb(248 113 113);
  font-size: 0.875rem;
  line-height: 1.25rem;
  width: 100%;
}
</style>
