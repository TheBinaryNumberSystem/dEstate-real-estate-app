import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (req, res, next) => {
  try {
    // get username, email, and password from user input (request body)
    const { username, email, password } = req.body;

    //Validate user input (request body)
    if (!username || !email || !password || !phone || !name) {
      return res.status(400).json({
        success: false,
        message: "username, email, password are required",
      });
    }

    const usernameRegex = /^[a-z]+[0-9]*$/; // username must start with lowercase letters and may be followed by digits only
    if (!usernameRegex.test(req.body.username)) {
      return res.status(400).json({
        success: false,
        message:
          "Username must start with lowercase letters and may be followed by digits only",
      });
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(req.body.email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    // Find out if username or email already exists in the database
    {
      /* Method 1: Sequentially check username and email i.e. one after another (expensive method thus not recommended for performance) */
    }
    // const emailExists = await User.findOne({ email }); //take out email from db
    // const usernameExists = await User.findOne({ username }); //take out username from db

    {
      /* Method 2: Parallel check (recommended for performance). Usuable only when the two queries are independent. */
    }
    const [emailExists, usernameExists] = await Promise.all([
      User.findOne({ email }),
      User.findOne({ username }),
    ]);

    // Check if both username and email already exist
    if (emailExists && usernameExists) {
      const error = new Error("User already exists");
      error.status = 400;
      return next(error);
    }

    // Check if only email exists
    if (emailExists) {
      const error = new Error("Email already exist!");
      error.status = 400;
      return next(error);
    }

    // Check if only username exists
    if (usernameExists) {
      const error = new Error("Username already exists");
      error.status = 400;
      return next(error);
    }

    // 🔒 Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the user and save to DB
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();

    // Respond user with success message
    res.status(201).json({
      success: true,
      message: "User registered successfully",
    });
  } catch (err) {
    console.error("Registration error:", err);
    next(err);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    // 0. Check if user is already logged in (i.e., token exists and is valid)
    const tokenFromCookie = req.cookies?.access_token;

    if (tokenFromCookie) {
      try {
        const decoded = jwt.verify(tokenFromCookie, process.env.JWT_SECRET);
        const existingUser = await User.findById(decoded.id);

        if (existingUser) {
          // 🔥 UPDATED: Check if password was changed after token was issued
          if (
            existingUser.passwordChangedAt &&
            decoded.iat <
              Math.floor(existingUser.passwordChangedAt.getTime() / 1000)
          ) {
            // Token is invalid due to password change, clear cookie and allow new login
            res.clearCookie("access_token");
          } else {
            return res.status(200).json({
              success: true,
              message: "You're already loggedin",
              user: {
                id: existingUser._id,
                username: existingUser.username,
                email: existingUser.email,
                avatar: existingUser.avatar, // Added avatar
              },
            });
          }
        }
      } catch (err) {
        console.error("From user.controller.js (loginUser): ", err);
        // Invalid token — clear cookie and allow login to proceed
        res.clearCookie("access_token");
      }
    }

    //take out username and password from user input (request body)
    const { username, password } = req.body;

    // Validate user input (request body)
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required",
      });
    }

    // find the user by username from db
    const user = await User.findOne({ username });

    // if user is not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // user found, now Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    // if password is invalid
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid password",
      });
    }

    // 3. Create JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    // 4. Set HttpOnly cookie and respond
    res
      .cookie("access_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax", // 🔥 CHANGED: from "strict" to "lax" for better compatibility
        maxAge: 60 * 60 * 1000, // 1 hour
      })
      .status(200)
      .json({
        success: true,
        message: "Login successful",
        // 🔥 REMOVED: token from response (security improvement)
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          avatar: user.avatar, // 🔥 ADDED: avatar for frontend
        },
      });
  } catch (error) {
    console.error("From user.controller.js (loginUser)", error);
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select("-password"); // Exclude password
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    // ✅ Ensure avatar is always returned properly
    let avatarUrl = user.avatar?.url; // default fallback

    if (user.avatar?.data && user.avatar?.contentType) {
      avatarUrl = `data:${
        user.avatar.contentType
      };base64,${user.avatar.data.toString("base64")}`;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        userType: user.userType,
        username: user.username,
        email: user.email,
        phone: user.phone,
        avatar: avatarUrl,
      },
    });
  } catch (err) {
    console.error("Error fetching current user:", err);
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { username, email, name, userType, phone } = req.body;
    const file = req.file; // Multer adds this if image is uploaded

    // check if any fields are provided
    if (!username && !email && !file && !name && !userType && !phone) {
      return res.status(400).json({
        success: false,
        message:
          "Username, email, name, userType, phone or profile image is required for update",
      });
    }

    const userId = req.userId; // From verifyToken

    // Prepare queries for checking conflicts
    const queries = [User.findById(userId)];
    if (username) {
      queries.push(User.findOne({ username, _id: { $ne: userId } }));
    }
    if (email) {
      queries.push(User.findOne({ email, _id: { $ne: userId } }));
    }

    // Execute queries in parallel
    const results = await Promise.all(queries);
    const [currentUser, existingUserByUsername, existingUserByEmail] = results;

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Build updates object
    const updates = {};
    const changes = [];

    if (username && username !== currentUser.username) {
      if (existingUserByUsername) {
        return res.status(400).json({
          success: false,
          message: "Failed! Username is not available",
        });
      }
      updates.username = username;
      changes.push("username");
    }

    if (email && email !== currentUser.email) {
      if (existingUserByEmail) {
        return res.status(400).json({
          success: false,
          message: "Failed! Email is in use with different username",
        });
      }
      updates.email = email;
      changes.push("email");
    }

    if (name && name !== currentUser.name) {
      updates.name = name;
      changes.push("name");
    }

    if (userType && userType !== currentUser.userType) {
      updates.userType = userType;
      changes.push("userType");
    }

    if (phone && phone !== currentUser.phone) {
      updates.phone = phone;
      changes.push("phone");
    }

    if (file) {
      updates["avatar.data"] = file.buffer;
      updates["avatar.contentType"] = file.mimetype;
      changes.push("avatar");
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Failed! No change detected in provided fields",
      });
    }

    // Perform update
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      {
        new: true,
        select: "-password",
        runValidators: true,
      }
    );

    // Success message
    const getSuccessMessage = (changes) => {
      if (changes.length === 1) return `${changes[0]} updated successfully!`;
      return `${changes.join(", ")} updated successfully!`;
    };

    res.status(200).json({
      success: true,
      message: getSuccessMessage(changes),
      user: updatedUser,
    });
  } catch (error) {
    console.error("Error in updating user details: ", error);
    next(error);
  }
};

export const logoutUser = (req, res) => {
  const token = req.cookies.access_token;

  if (!token) {
    return res.status(400).json({
      success: false,
      message: "You're already logged out",
    });
  }

  res.clearCookie("access_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax", // 🔥 CHANGED: from "Strict" to "lax" to match login controller
  });

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const deleteUser = async (req, res, next) => {
  try {
    const userId = req.userId; // set by verifyToken

    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found!" });
    }

    res.clearCookie("access_token");

    res.status(200).json({
      success: true,
      message: "User account deleted successfully!",
    });
  } catch (error) {
    console.error("Error in deleting your account:", error);
    next(error);
  }
};

// export const getUserById = async (req, res, next) => {
//   try {
//     const userId = req.params.id;
//     const user = await User.findById(userId).select("-password");
//     if (!user) {
//       return res
//         .status(404)
//         .json({ success: false, message: "User not found" });
//     }
//     res.status(200).json({ success: true, user });
//   } catch (error) {
//     console.error("Error fetching user by ID:", error);
//     next(error);
//   }
// };
