<script setup lang="ts">
import { object, string, type InferType } from 'yup'
import type { FormSubmitEvent } from '#ui/types'
import {consola} from "consola";

const supabase = useSupabaseClient()
const router = useRouter()

const emit = defineEmits(['logged-in'])

const schema = object({
  email: string()
    .email('Invalid email')
    .required('Required'),
  password: string()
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

  console.info("Auth response", auth)

  if (auth.error && auth.error.message == "Invalid login credentials") {
    error.value = "Invalid email or password"
    return;
  } else {
    error.value = undefined
  }

  if (auth.data.user) {
    emit('logged-in', auth.data.user)
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="login-modal" @submit="login" ref="form">
    <div v-if="error" class="error">
      {{ error }}
    </div>

    <UFormGroup label="Email" name="email">
      <UInput v-model="state.email" autocomplete="email" />
    </UFormGroup>

    <UFormGroup label="Password" name="password">
      <UInput v-model="state.password" type="password" autocomplete="current_password" />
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
