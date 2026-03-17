export const env = {
    cookieSecure: process.env.NODE_ENV === "production",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "24h",
    jwtSecret: process.env.JWT_SECRET || "24h",
    port: parseInt(process.env.PORT || "4000", 10),
    mongoUri: process.env.MONGO_URI ?? "mongodb://localhost:27017/helpdesk",
    nodeEnv: process.env.NODE_ENV ?? "development",
    clientUrl: process.env.CLIENT_URL ?? "http://localhost:3000",
};