import { Router } from "express";
import { body, matchedData, query, validationResult } from "express-validator";
import { addPost } from "../db/queries.js";
import { checkAuthenticated } from "../app.js";
import methodOverride from "method-override";
import pool from "../db/pool.js";

const postRouter = Router();

// allows us to handle DELETE requests from forms by using a query parameter like ?_method=DELETE
// because forms only support GET and POST methods, this middleware will look for the _method query parameter and override the request method accordingly
postRouter.use(methodOverride('_method')) 

const validatePost = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3 })
    .withMessage("Title must be at least 3 characters"),

  body("content")
    .trim()
    .notEmpty()
    .withMessage("Content is required")
    .isLength({ min: 10 })
    .withMessage("Content must be at least 10 characters"),

    (req, res, next) => {
      const errors = validationResult(req);
    
      if (!errors.isEmpty()) {
        return res.status(400).render('add-post', {
          errors: errors.array(),
        });
      }
    
      return next();
    }
]

postRouter.get('/add', checkAuthenticated, (req, res) => {
  res.render('add-post', {errors: []})
})

postRouter.post('/add', validatePost, async (req, res) => {
  try {
    const { title, content } = matchedData(req);
    const addedPost = await addPost(title, content, req.user.id)

    console.log(`Post added: ${title} by user ${req.user.fname}`)
    res.redirect('/');
  } catch (error) {
    if (error) throw error
  }
})

postRouter.delete('/delete/:id', checkAuthenticated, isAdmin, async (req, res) => {
  // Implement post deletion logic here
  try {
    const { id } = req.params;
  
    await pool.query(
      "DELETE FROM posts WHERE id = $1",
      [id]
    );

    console.log(`Post with id ${id} deleted by admin ${req.user.fname}`)
  
    res.redirect('/');
  } catch (error) {
    if (error) throw error
  }
})

async function isAdmin(req, res, next){
  // Check if user is an admin
  if (!req.user.is_admin) {
    return res.status(403).redirect('/'); // Redirect non-admin users to home page
  }
  return next();
}

export default postRouter