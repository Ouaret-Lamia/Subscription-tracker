import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { JWT_EXPIRES_IN, JWT_SECRET } from "../config/env.js";

export const signUp = async (req, res, next) => {

  // This session isn't a user session, it's a mongoose session for transactions. 
  // basically it runs any transaction with the DB in an atomic form (tout ou rien). 
  // So when there's an error we imediately stop everything and return that error, 
  // for example if we're creating a user and there's an error in the middle we don't create it half finished, we give the error and undo everything
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { name, email, password } = req.body;

    // check if the user already exists
    const existingUser = await User.findOne({ email })

    if(existingUser) {
        const error =new Error("User already exists")
        error.statusCode = 409
        throw error
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(password, salt)

    const newUsers = await User.create([{name, email, password: hashedPassword}], { session })

    const token = jwt.sign({userId: newUsers[0]._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN })

    await session.commitTransaction();
    session.endSession()

    res.status(201).json({success: true, message: "User created successfully", token, data: {
        token, 
        user: newUsers[0]
    }})
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const signIn = (req, res, next) => {};

export const signOut = (req, res, next) => {};
