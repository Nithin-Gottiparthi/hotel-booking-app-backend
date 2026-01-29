import { ApiError } from "../utils/ApiError.js";

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) throw new ApiError(401, "Not authorized");

    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, "You don't have permission to access this route");
    }
    next();
  };
};
