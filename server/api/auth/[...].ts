import { NuxtAuthHandler } from '#auth'
import CredentialsProvider from "next-auth/providers/credentials";
import login from "~/server/utils/auth";

export default NuxtAuthHandler({
  secret: useRuntimeConfig().private.pepper,
  pages: {
    signIn: '/login',
  },
  providers: [
    CredentialsProvider.default({
      name: "Credentials",

      async authorize(credentials, req) {
        let user: any;
        if (credentials.username) {
          user = await login(credentials.username, "username", credentials.password);
        } else if (credentials.email) {
          user = await login(credentials.email, "email", credentials);
        }
        console.log('user', user)
        return user;
      }
    })
  ]
})
