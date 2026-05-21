import { Router } from "express";
import { checkAuthenticated } from "../app.js";
import { body, validationResult } from "express-validator";
import { addToClub } from "../db/queries.js";
import pool from "../db/pool.js";
import bcrypt from 'bcrypt';

const joinRouter = Router()

const validateCode = [
  body('access_code')
  .isLength({ min: 4, max:4 }).withMessage('Access code must be 4 digits')
  .isNumeric().withMessage('Access code must contain only numbers'),

  (req, res, next) => {
    const errors = validationResult(req);
      
    if (!errors.isEmpty()) {
      const errorList = errors.array();

      return res.render('join', {errors: errorList})
    }

    return next()
  }
]

joinRouter.get('/', checkAuthenticated, (req, res) => {
  res.render('join', {errors: []})
})

joinRouter.post('/', validateCode, checkCode, async (req, res) => {
  try {
    const addedUser = await addToClub(req.user)
    console.log(`${addedUser.fname} was added to the club`)
    res.redirect('/')
  } catch (error) {
    if (error) throw error
  }
})

// check if code is valid
async function checkCode(req, res, next){
  try {
    const result = await pool.query('SELECT value FROM app_settings WHERE key = $1', ["ACCESS_CODE"])
    const storedCode = result.rows[0].value

    const codeMatch = await bcrypt.compare(req.body.access_code, storedCode)

    if (!codeMatch) throw new Error('Invalid code')
    
    return next()
  } catch (error) {
    res.render('join', {errors: [{msg: error.message}]})
  }
}

export default joinRouter