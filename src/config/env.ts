
import dotenv from 'dotenv'
import path from 'path';


dotenv.config({
    path: path.join(process.cwd(), '.env.example')
})

const config = {
    port : process.env.PORT,
    connect_string: process.env.DATABASE_URL as string
}

export default config