module.exports = (req, res, next) => {
  const startTime = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - startTime;
    const ip = req.ip || req.connection?.remoteAddress;

    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${ip} - ${duration}ms`
    );
  });

  next();
};
