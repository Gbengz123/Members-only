import { Pool } from "pg";
if (process.env.NODE_ENV !== 'production') {
  await import ('dotenv/config')
}

export default new Pool({ connectionString: process.env.DB_URL });