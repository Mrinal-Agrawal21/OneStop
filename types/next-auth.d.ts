import NextAuth from "next-auth";

declare module "next-auth" {
    interface User {
        id: string;
        username: string;
    }

    interface Session {
        user: User & {
            id:string;
            username: string;
        } 
        token: {
            username: string;
        }
    }
}
declare module "next-auth/jwt" {
    interface JWT {
        id: string;
        username: string;
    }
}