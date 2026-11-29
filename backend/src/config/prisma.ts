import {env} from "./env.js"
import { PrismaPg } from "@prisma/adapter-pg"
import {PrismaClient} from "../generated/prisma/client.js"

const connectionString = env.databaseurl

if (!connectionString) {
    throw new Error('DATABASE_URL não está definida no .env')
}
const adapter = new PrismaPg({connectionString})

export const prisma = new PrismaClient({adapter})