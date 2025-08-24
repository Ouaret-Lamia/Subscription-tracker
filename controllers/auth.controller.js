import mongoose from "mongoose";

export const signUp = async (req, res, next) => {

  // This session isn't a user session, it's a mongoose session for transactions. 
  // basically it runs any transaction with the DB in an atomic form (tout ou rien). 
  // So when there's an error we imediately stop everything and return that error, 
  // for example if we're creating a user and there's an error in the middle we don't create it half finished, we give the error and undo everything
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    

    await session.commitTransaction();
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    next(error);
  }
};

export const signIn = (req, res, next) => {};

export const signOut = (req, res, next) => {};
