import { User } from "./../models/user.model";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
export const registerUserService = async (
   email: string,
   password: string,
   username: string,
) => {
   const isUserExist = await User.findOne({ email });

   if (isUserExist) {
      throw new Error("User already exists");
   }

   const salt = await bcrypt.genSalt(10);
   const hashPassword = await bcrypt.hash(password, salt);

   const newUser = new User({ email, password: hashPassword, username });
   await newUser.save();
   return newUser;
};

export const loginUserService = async (email: string, password: string) => {
   const user = await User.findOne({ email });
   if (!user) {
      throw new Error("User not found");
   }
   const isPasswordMatch = await bcrypt.compare(password, user.password);
   if (!isPasswordMatch) {
      throw new Error("Invalid credentials");
   }
   return user;
};

export const accessTokenService = (user: any) => {
   const accessToken = jwt.sign(
      { userId: user._id },
      process.env.ACCESS_TOKEN_SECRET!,
      {
         expiresIn: "15m",
      },
   );
   return accessToken;
};

export const refreshTokenService = (user: any) => {
   const refreshToken = jwt.sign(
      { _id: user._id },
      process.env.REFRESH_TOKEN_SECRET!,
      {
         expiresIn: "7d",
      },
   );
   return refreshToken;
};

export const verifyAccessToken = (token: string) => {
   return jwt.verify(token, process.env.ACCESS_TOKEN_SECRET!);
};

export const sanitizeUser = (user: User) => ({
   _id: user._id,
   email: user.email,
   username: user.username,
});
