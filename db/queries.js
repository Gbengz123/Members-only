import pool from './pool.js';
import bcrypt from 'bcrypt'

export const insertUser = async (userData) => {
  const { first_name, last_name, email, password, is_admin } = userData;

  const hashedPassword = await bcrypt.hash(password, 10);

  const query = `
    INSERT INTO users (fname, lname, email, password, is_admin)
    VALUES ($1, $2, $3, $4, $5)
  `;

  const values = [first_name, last_name, email, hashedPassword, is_admin];

  try {
    const result = await pool.query(query, values);
  } catch (err) {
    console.error('Error inserting user:', err);
    throw err;
  }
}

export async function addToClub(user){
  try {
    // update memebership status in db
    await pool.query(
      `UPDATE users
        SET is_member = true
        WHERE id = $1`,
      [user.id]
    );

    return user
  } catch (error) {
    if (error) throw error
  }
}

export async function addPost(title, content, userId){
  const query = `
    INSERT INTO posts (title, content, user_id)
    VALUES ($1, $2, $3)
  `;

  const values = [title, content, userId];

  try {
    const result = await pool.query(query, values);
    return result
  } catch (error) {
    if (error) throw error
  }
}

export async function getPosts(){
  const query = `
    SELECT posts.id, posts.title, posts.content, users.fname AS author, posts.created_at
    FROM posts
    JOIN users ON posts.user_id = users.id
    ORDER BY posts.created_at DESC
  `;

  try {
    const result = await pool.query(query);
    return result.rows
  } catch (error) {
    if (error) throw error
  }
}




