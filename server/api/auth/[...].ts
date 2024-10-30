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
        if (credentials.username) {
          return login(credentials.username, "username", credentials.password);
        } else if (credentials.email) {
          return login(credentials.email, "email", credentials);
        }
      }
    })
  ],
  callbacks: {
    jwt({token, user}) {
      if (user) {
        token.user = user
      }
      return token
    },
    async session({ session, token }) {
      const user: any = token.user

      return {
        ...session,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        }
      }
    },
  }
})
