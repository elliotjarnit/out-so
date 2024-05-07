<script setup lang="ts">
import { object, string, type InferType } from 'yup'
import type { FormSubmitEvent } from '#ui/types'

const supabase = useSupabaseClient()

const schema = object({
  email: string().email('Invalid email').required('Required'),
  password: string()
    .min(8, 'Must be at least 8 characters')
    .max(32, 'Character limit reached')
    .matches(/(?=.*[a-z])/, "Must have at least one lowercase letter")
    .matches(/(?=.*[A-Z])/, "Must be at least one uppercase letter")
    .matches(/(?=.*\d)/, "Must be at least one number")
    .matches(/^[^ ]+$/, "Password cannot contain spaces")
    .required('Required')
})

const error = ref<string | undefined>(undefined)

type Schema = InferType<typeof schema>

const state = reactive<{
  email: string | undefined
  password: string | undefined
}>({
  email: undefined,
  password: undefined
})

async function login () {
  const auth = await supabase.auth.signInWithPassword({
    email: state.email ?? '',
    password: state.password ?? ''
  })

  if (auth.error && auth.error.message == "Invalid login credentials") {
    error.value = "Invalid email or password"
  } else {
    error.value = undefined
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="login-modal" @submit="login" ref="form">
    <div v-if="error" class="error">
      {{ error }}
    </div>

    <UFormGroup label="Email" name="email">
      <UInput v-model="state.email" />
    </UFormGroup>

    <UFormGroup label="Password" name="password">
      <UInput v-model="state.password" type="password" />
    </UFormGroup>

    <UButton type="submit">
      Login
    </UButton>
  </UForm>
</template>

<style scoped>
.login-modal {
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
