export const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  console.error("Error in request:", err.message);
  // Hide internal details (database or Gemini errors) from visitors.
  return res.status(status).json({
    success: false,
    message: status < 500 || status === 502 ? err.message : "Something went wrong. Please try again later.",
  });
};
